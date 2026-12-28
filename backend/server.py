import asyncio
from contextlib import suppress
import hmac
import re
from fastapi import BackgroundTasks, FastAPI, APIRouter, Depends, Header, File, Form, HTTPException, Path as ApiPath, Query, Request, Response, UploadFile
from starlette.concurrency import run_in_threadpool
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel, ReturnDocument
from pymongo.errors import DuplicateKeyError
import os
import logging
import requests
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, StringConstraints
from typing import Annotated, List, Literal, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

try:
    from backend.clerk_auth import clerk_router, require_user
    from backend.storage import APP_NAME, get_object, put_object
    from backend.reminders import send_due_reminders
except ModuleNotFoundError:
    from clerk_auth import clerk_router, require_user
    from storage import APP_NAME, get_object, put_object
    from reminders import send_due_reminders

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

INDEXES: dict[str, list[IndexModel]] = {
    "quotes": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
    ],
    "photos": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "cron_runs": [IndexModel([("run_id", ASCENDING)], name="run_id", unique=True)],
    "blocks": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "testimonials": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "media": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("slot", ASCENDING)], name="slot")],
    "media_chunks": [IndexModel([("upload_id", ASCENDING), ("index", ASCENDING)], name="upload_chunk", unique=True)],
    "texts": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "palettes": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "styles": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "services": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "packages": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "events": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "settings": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "moodboards": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------- Roles ----------
ROLES = ["admin", "member"]
DEFAULT_ROLE = "member"
ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"


def effective_role(role) -> str:
    return role if role in ROLES else DEFAULT_ROLE


def _is_admin_email(user_id: str) -> bool:
    admins = {e.strip().lower() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if e.strip()}
    if not admins:
        return False
    r = requests.get(f"https://api.clerk.com/v1/users/{user_id}", timeout=10,
                     headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "User-Agent": "emergent-app"})
    r.raise_for_status()
    return any(e["email_address"].lower() in admins and (e.get("verification") or {}).get("status") == "verified"
               for e in r.json()["email_addresses"])


async def current_member(user: dict = Depends(require_user)) -> dict:
    uid = user["user_id"]
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member is None or member.get("role") != "admin":
        # Re-check the allow-list until granted, so owners added later to ADMIN_EMAIL get access.
        role = "admin" if _is_admin_email(uid) else DEFAULT_ROLE
        try:
            member = await db.users.find_one_and_update(
                {"user_id": uid}, {"$set": {"role": role, "env": ENV}, "$setOnInsert": {"user_id": uid}},
                upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER)
        except DuplicateKeyError:
            member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    return {**member, "env": ENV, "role": effective_role(member.get("role"))}


def require_role(*roles: str):
    async def check(member: dict = Depends(current_member)) -> dict:
        if member["role"] not in roles:
            raise HTTPException(status_code=403, detail="Not allowed")
        return member
    return check

admin_only = require_role("admin")

MOOD_PREFIXES = ("estilo-", "evento-", "ref-", "foto-")


def check_mood_keys(keys: List[str]) -> None:
    # Only catalogue keys are stored; the site resolves them to its own images and names.
    if any(not (0 < len(k) <= 140) or not k.startswith(MOOD_PREFIXES) for k in keys):
        raise HTTPException(422, "Moodboard inválido")


# ---------- Quotes ----------
STATUSES = ["nuevo", "en_contacto", "presupuesto_enviado", "senado", "realizado", "descartado"]


TIME_RE = r"^$|^([01]\d|2[0-3]):[0-5]\d$"
DATE_RE = r"^\d{4}-\d{2}-\d{2}$"


class QuoteCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40)
    email: Optional[str] = Field(default="", max_length=160)
    event_type: str = Field(max_length=60)
    event_date: Optional[str] = Field(default="", max_length=40)
    event_time: Optional[str] = Field(default="", pattern=TIME_RE)
    event_end: Optional[str] = Field(default="", pattern=TIME_RE)
    guests: Optional[int] = Field(default=None, ge=1, le=100000)
    zone: str = Field(max_length=60)
    services: List[str] = Field(default_factory=list, max_length=20)
    palette: Optional[str] = Field(default="", max_length=40)
    style: Optional[str] = Field(default="", max_length=40)
    package: Optional[str] = Field(default="", max_length=60)
    moodboard: List[str] = Field(default_factory=list, max_length=60)
    message: Optional[str] = Field(default="", max_length=2000)
    responsable: Literal["guada", "juli"]


class ChecklistItem(BaseModel):
    id: str = Field(min_length=1, max_length=24)
    text: str = Field(min_length=1, max_length=120)
    done: bool = False


class Quote(QuoteCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8].upper())
    status: str = "nuevo"
    notes: str = ""
    checklist: List[ChecklistItem] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class QuoteUpdate(BaseModel):
    status: Optional[Literal["nuevo", "en_contacto", "presupuesto_enviado", "senado", "realizado", "descartado"]] = None
    notes: Optional[str] = Field(default=None, max_length=4000)
    checklist: Optional[List[ChecklistItem]] = Field(default=None, max_length=40)
    event_date: Optional[str] = Field(default=None, pattern=r"^$|" + DATE_RE[1:])
    event_time: Optional[str] = Field(default=None, pattern=TIME_RE)
    event_end: Optional[str] = Field(default=None, pattern=TIME_RE)


@api_router.get("/")
async def root():
    return {"message": "Aurelia API"}


@api_router.post("/quotes", response_model=Quote)
async def create_quote(payload: QuoteCreate):
    check_mood_keys(payload.moodboard)
    quote = Quote(**payload.model_dump())
    await db.quotes.insert_one(quote.model_dump())
    return quote


@api_router.get("/availability")
async def availability(date: str = Query(pattern=DATE_RE)):
    """Public: whether a date already has a confirmed (señado) event, with its schedule only."""
    docs = await db.quotes.find({"status": "senado", "event_date": date},
                                {"_id": 0, "event_time": 1, "event_end": 1}).to_list(50)
    slots = sorted(({"start": d.get("event_time") or "", "end": d.get("event_end") or ""} for d in docs),
                   key=lambda x: x["start"] or "99")
    blocked = await db.blocks.find_one({"is_deleted": False, "start": {"$lte": date}, "end": {"$gte": date}}, {"_id": 1})
    return {"date": date, "taken": bool(slots), "slots": slots, "blocked": blocked is not None}


# ---------- Blocked dates (vacations, exams) ----------
class BlockCreate(BaseModel):
    start: str = Field(pattern=DATE_RE)
    end: str = Field(pattern=DATE_RE)
    reason: str = Field(default="", max_length=120)


class Block(BlockCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:10])
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@api_router.get("/blocks", response_model=List[Block])
async def list_blocks(_: dict = Depends(admin_only)):
    return await db.blocks.find({"is_deleted": False}, {"_id": 0}).sort("start", 1).to_list(500)


@api_router.post("/blocks", response_model=Block)
async def create_block(payload: BlockCreate, _: dict = Depends(admin_only)):
    if payload.end < payload.start:
        raise HTTPException(422, "La fecha de fin es anterior a la de inicio")
    block = Block(start=payload.start, end=payload.end, reason=payload.reason.strip())
    await db.blocks.insert_one({**block.model_dump(), "is_deleted": False})
    return block


@api_router.delete("/blocks/{block_id}")
async def remove_block(block_id: str, _: dict = Depends(admin_only)):
    res = await db.blocks.update_one({"id": block_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.matched_count:
        raise HTTPException(404, "Bloqueo no encontrado")
    return {"ok": True}


@api_router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "role": member["role"]}


@api_router.get("/quotes", response_model=List[Quote])
async def list_quotes(_: dict = Depends(admin_only)):
    return await db.quotes.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)


@api_router.patch("/quotes/{quote_id}", response_model=Quote)
async def update_quote(quote_id: str, payload: QuoteUpdate, _: dict = Depends(admin_only)):
    changes = payload.model_dump(exclude_none=True)
    if not changes:
        raise HTTPException(status_code=400, detail="Nada para actualizar")
    if "event_date" in changes:
        # A rescheduled event must be reminded again for its new date.
        current = await db.quotes.find_one({"id": quote_id}, {"_id": 0, "event_date": 1})
        if current and current.get("event_date") != changes["event_date"]:
            changes["reminders_sent"] = []
    doc = await db.quotes.find_one_and_update({"id": quote_id}, {"$set": changes},
                                              projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return doc


# ---------- Photos (real events gallery) ----------
PHOTO_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
MAX_PHOTO_BYTES = 8 * 1024 * 1024


class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    category: str
    created_at: str


def _storage_error(exc: Exception) -> HTTPException:
    code = getattr(getattr(exc, "response", None), "status_code", None)
    if code == 402:
        return HTTPException(402, "El almacenamiento está sin crédito. Probá de nuevo en unos minutos.")
    if code == 439:
        return HTTPException(507, "Se alcanzó el límite de almacenamiento.")
    if code == 403:
        return HTTPException(503, "El almacenamiento de archivos está desactivado en la cuenta.")
    logging.getLogger(__name__).error("storage error: %s", exc)
    return HTTPException(503, "No se pudo acceder al almacenamiento. Probá de nuevo.")


@api_router.get("/photos", response_model=List[Photo])
async def list_photos():
    return await db.photos.find({"is_deleted": False}, {"_id": 0}).sort("created_at", -1).to_list(500)


@api_router.post("/photos", response_model=Photo)
async def upload_photo(file: UploadFile = File(...), title: str = Form(..., min_length=2, max_length=120),
                       category: str = Form(..., min_length=2, max_length=60), member: dict = Depends(admin_only)):
    ext = PHOTO_TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(415, "Solo se aceptan imágenes JPG, PNG o WEBP.")
    data = await file.read()
    if len(data) > MAX_PHOTO_BYTES:
        raise HTTPException(413, "La imagen supera los 8 MB.")
    try:
        result = await run_in_threadpool(put_object, f"{APP_NAME}/photos/{uuid.uuid4()}.{ext}", data, file.content_type)
    except Exception as exc:
        raise _storage_error(exc)
    record = {"id": uuid.uuid4().hex[:12], "title": title.strip(), "category": category.strip(),
              "owner_id": member["user_id"], "storage_path": result["path"], "original_filename": file.filename,
              "content_type": file.content_type, "size": len(data), "is_deleted": False,
              "created_at": datetime.now(timezone.utc).isoformat()}
    await db.photos.insert_one(record.copy())
    return record


@api_router.get("/photos/{photo_id}/file")
async def photo_file(photo_id: str):
    record = await db.photos.find_one({"id": photo_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "Foto no encontrada")
    try:
        data, _ = await run_in_threadpool(get_object, record["storage_path"])
    except Exception as exc:
        raise _storage_error(exc)
    return Response(content=data, media_type=record["content_type"],
                    headers={"Cache-Control": "public, max-age=604800, immutable"})


@api_router.delete("/photos/{photo_id}")
async def remove_photo(photo_id: str, _: dict = Depends(admin_only)):
    res = await db.photos.update_one({"id": photo_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.matched_count:
        raise HTTPException(404, "Foto no encontrada")
    return {"ok": True}


# ---------- Section media (images / videos the owners replace from the panel) ----------
MEDIA_TYPES = {**PHOTO_TYPES, "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"}
MAX_IMAGE_BYTES = 8 * 1024 * 1024
MAX_VIDEO_BYTES = 40 * 1024 * 1024
MAX_CHUNK_BYTES = 3 * 1024 * 1024  # same chunk size the panel sends
SLOT_RE = r"^[a-z0-9]+(-[a-z0-9]+)*$"
_media_cache: dict = {}


class MediaItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    slot: str
    kind: Literal["image", "video"]
    created_at: str


@api_router.get("/media", response_model=List[MediaItem])
async def list_media():
    return await db.media.find({"is_deleted": False}, {"_id": 0}).to_list(500)


@api_router.post("/media/{slot}/chunk")
async def upload_media_chunk(slot: str = ApiPath(pattern=SLOT_RE, max_length=60), file: UploadFile = File(...),
                             upload_id: str = Form(..., pattern=r"^[a-f0-9]{32}$"), index: int = Form(..., ge=0, le=20),
                             total: int = Form(..., ge=1, le=20), content_type: str = Form(...),
                             member: dict = Depends(admin_only)):
    """Chunked upload (keeps each request small). The last chunk assembles the file and replaces the slot."""
    ext = MEDIA_TYPES.get(content_type)
    if not ext:
        raise HTTPException(415, "Solo se aceptan imágenes JPG, PNG o WEBP y videos MP4, WEBM o MOV.")
    kind = "video" if content_type.startswith("video/") else "image"
    limit = MAX_VIDEO_BYTES if kind == "video" else MAX_IMAGE_BYTES
    data = await file.read()
    if len(data) > MAX_CHUNK_BYTES or index >= total or (total - 1) * MAX_CHUNK_BYTES >= limit:
        raise HTTPException(413, f"El archivo supera el máximo de {limit // (1024 * 1024)} MB.")
    await db.media_chunks.update_one({"upload_id": upload_id, "index": index},
                                     {"$set": {"data": data, "owner_id": member["user_id"],
                                               "created_at": datetime.now(timezone.utc)}}, upsert=True)
    if index < total - 1:
        return {"done": False}
    parts = await db.media_chunks.find({"upload_id": upload_id, "owner_id": member["user_id"]}).sort("index", 1).to_list(total)
    await db.media_chunks.delete_many({"upload_id": upload_id})  # temporary upload pieces only
    if [p["index"] for p in parts] != list(range(total)):
        raise HTTPException(400, "La subida quedó incompleta. Probá de nuevo.")
    blob = b"".join(p["data"] for p in parts)
    if len(blob) > limit:
        raise HTTPException(413, f"El archivo supera el máximo de {limit // (1024 * 1024)} MB.")
    try:
        result = await run_in_threadpool(put_object, f"{APP_NAME}/media/{uuid.uuid4()}.{ext}", blob, content_type)
    except Exception as exc:
        raise _storage_error(exc)
    await db.media.update_many({"slot": slot, "is_deleted": False}, {"$set": {"is_deleted": True}})
    record = {"id": uuid.uuid4().hex[:12], "slot": slot, "kind": kind, "storage_path": result["path"],
              "content_type": content_type, "size": len(blob), "owner_id": member["user_id"], "is_deleted": False,
              "created_at": datetime.now(timezone.utc).isoformat()}
    await db.media.insert_one(record.copy())
    return {"done": True, "item": MediaItem(**record)}


@api_router.delete("/media/{slot}")
async def restore_media(slot: str = ApiPath(pattern=SLOT_RE, max_length=60), _: dict = Depends(admin_only)):
    """Back to the original image of the slot (soft delete of the replacement)."""
    res = await db.media.update_many({"slot": slot, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Ese lugar ya usa la imagen original")
    return {"ok": True}


@api_router.get("/media/{media_id}/file")
async def media_file(media_id: str, request: Request):
    record = await db.media.find_one({"id": media_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "Archivo no encontrado")
    data = _media_cache.get(media_id)
    if data is None:
        try:
            data, _ = await run_in_threadpool(get_object, record["storage_path"])
        except Exception as exc:
            raise _storage_error(exc)
        if len(_media_cache) >= 3:  # tiny cache so video range requests do not re-download the object
            _media_cache.pop(next(iter(_media_cache)))
        _media_cache[media_id] = data
    headers = {"Cache-Control": "public, max-age=604800, immutable", "Accept-Ranges": "bytes"}
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", request.headers.get("range", ""))
    if match and (match.group(1) or match.group(2)):
        size = len(data)
        if match.group(1):
            start, end = int(match.group(1)), min(int(match.group(2) or size - 1), size - 1)
        else:
            start, end = max(size - int(match.group(2)), 0), size - 1
        if start > end:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{size}"})
        headers["Content-Range"] = f"bytes {start}-{end}/{size}"
        return Response(content=data[start:end + 1], status_code=206, media_type=record["content_type"], headers=headers)
    return Response(content=data, media_type=record["content_type"], headers=headers)


# ---------- Site texts (titles and copy the owners change from the panel) ----------
TEXT_KEY_RE = r"^[a-z0-9]+(\.[a-z0-9]+)+$"


class TextValue(BaseModel):
    value: str = Field(min_length=1, max_length=400)


class SiteText(TextValue):
    model_config = ConfigDict(extra="ignore")
    key: str


@api_router.get("/texts", response_model=List[SiteText])
async def list_texts():
    return await db.texts.find({"is_deleted": False}, {"_id": 0}).to_list(500)


@api_router.put("/texts/{key}", response_model=SiteText)
async def set_text(payload: TextValue, key: str = ApiPath(pattern=TEXT_KEY_RE, max_length=60),
                   member: dict = Depends(admin_only)):
    value = payload.value.strip()
    if not value:
        raise HTTPException(422, "El texto no puede quedar vacío")
    await db.texts.update_one({"key": key}, {"$set": {"value": value, "is_deleted": False, "updated_by": member["user_id"],
                                                     "updated_at": datetime.now(timezone.utc).isoformat()}}, upsert=True)
    return SiteText(key=key, value=value)


@api_router.delete("/texts/{key}")
async def restore_text(key: str = ApiPath(pattern=TEXT_KEY_RE, max_length=60), _: dict = Depends(admin_only)):
    """Back to the site's original text (soft delete of the edited one)."""
    res = await db.texts.update_one({"key": key, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Ese texto ya es el original")
    return {"ok": True}


# ---------- Palettes (the owners edit the site's palettes and add their own) ----------
MAX_PALETTES = 30


class PaletteIn(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    colors: List[Annotated[str, StringConstraints(pattern=r"^#[0-9A-Fa-f]{6}$")]] = Field(min_length=2, max_length=6)
    mood: str = Field(default="", max_length=120)


class Palette(PaletteIn):
    model_config = ConfigDict(extra="ignore")
    id: str


@api_router.get("/palettes", response_model=List[Palette])
async def list_palettes():
    return await db.palettes.find({"is_deleted": False}, {"_id": 0}).sort("created_at", 1).to_list(MAX_PALETTES * 2)


@api_router.put("/palettes/{palette_id}", response_model=Palette)
async def set_palette(payload: PaletteIn, palette_id: str = ApiPath(pattern=r"^[a-z0-9]{1,24}$"),
                      member: dict = Depends(admin_only)):
    """Creates a palette, or replaces one of the site's own palettes with the same id."""
    name = payload.name.strip()
    if len(name) < 2:
        raise HTTPException(422, "La paleta necesita un nombre")
    exists = await db.palettes.find_one({"id": palette_id, "is_deleted": False}, {"_id": 1})
    if not exists and await db.palettes.count_documents({"is_deleted": False}) >= MAX_PALETTES:
        raise HTTPException(422, f"Se pueden guardar hasta {MAX_PALETTES} paletas")
    now = datetime.now(timezone.utc).isoformat()
    data = {"name": name, "colors": payload.colors, "mood": payload.mood.strip()}
    await db.palettes.update_one({"id": palette_id},
                                 {"$set": {**data, "is_deleted": False, "updated_by": member["user_id"], "updated_at": now},
                                  "$setOnInsert": {"created_at": now}}, upsert=True)
    return Palette(id=palette_id, **data)


@api_router.delete("/palettes/{palette_id}")
async def remove_palette(palette_id: str = ApiPath(pattern=r"^[a-z0-9]{1,24}$"), _: dict = Depends(admin_only)):
    """Removes an added palette, or brings back the site's original one (soft delete)."""
    res = await db.palettes.update_one({"id": palette_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Paleta no encontrada")
    return {"ok": True}


# ---------- Custom styles (the owners add their own styles to the catalogue) ----------
MAX_STYLES = 30
STYLE_ID_RE = r"^x[a-z0-9]{4,20}$"  # the "x" prefix keeps them apart from the site's own style ids
ShortId = Annotated[str, StringConstraints(pattern=r"^[a-z0-9]{1,24}$")]


class StyleIn(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    mood: str = Field(default="", max_length=160)
    furniture: List[Annotated[str, StringConstraints(min_length=1, max_length=80)]] = Field(default_factory=list, max_length=12)
    items: List[Annotated[str, StringConstraints(min_length=1, max_length=60)]] = Field(default_factory=list, max_length=8)
    palettes: List[ShortId] = Field(min_length=1, max_length=12)
    para: List[ShortId] = Field(min_length=1, max_length=12)


class CatalogStyle(StyleIn):
    model_config = ConfigDict(extra="ignore")
    id: str


@api_router.get("/styles", response_model=List[CatalogStyle])
async def list_styles():
    return await db.styles.find({"is_deleted": False}, {"_id": 0}).sort("created_at", 1).to_list(MAX_STYLES)


@api_router.put("/styles/{style_id}", response_model=CatalogStyle)
async def set_style(payload: StyleIn, style_id: str = ApiPath(pattern=STYLE_ID_RE), member: dict = Depends(admin_only)):
    data = payload.model_dump()
    data["name"], data["mood"] = payload.name.strip(), payload.mood.strip()
    if len(data["name"]) < 2:
        raise HTTPException(422, "El estilo necesita un nombre")
    exists = await db.styles.find_one({"id": style_id, "is_deleted": False}, {"_id": 1})
    if not exists and await db.styles.count_documents({"is_deleted": False}) >= MAX_STYLES:
        raise HTTPException(422, f"Se pueden agregar hasta {MAX_STYLES} estilos")
    now = datetime.now(timezone.utc).isoformat()
    await db.styles.update_one({"id": style_id},
                               {"$set": {**data, "is_deleted": False, "updated_by": member["user_id"], "updated_at": now},
                                "$setOnInsert": {"created_at": now}}, upsert=True)
    return CatalogStyle(id=style_id, **data)


@api_router.delete("/styles/{style_id}")
async def remove_style(style_id: str = ApiPath(pattern=STYLE_ID_RE), _: dict = Depends(admin_only)):
    res = await db.styles.update_one({"id": style_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Estilo no encontrado")
    return {"ok": True}


# ---------- Catalogue order (the owners choose in which order the styles are shown) ----------
class ItemOrder(BaseModel):
    ids: List[ShortId] = Field(max_length=60)


async def read_order(key: str) -> List[str]:
    doc = await db.settings.find_one({"key": key}, {"_id": 0, "ids": 1})
    return (doc or {}).get("ids", [])


async def write_order(key: str, payload: ItemOrder, member: dict) -> List[str]:
    """An empty list means the site's original order."""
    ids = list(dict.fromkeys(payload.ids))
    await db.settings.update_one({"key": key}, {"$set": {"ids": ids, "updated_by": member["user_id"],
                                                         "updated_at": datetime.now(timezone.utc).isoformat()}}, upsert=True)
    return ids


@api_router.get("/style-order", response_model=List[str])
async def get_style_order():
    return await read_order("style_order")


@api_router.put("/style-order", response_model=List[str])
async def set_style_order(payload: ItemOrder, member: dict = Depends(admin_only)):
    return await write_order("style_order", payload, member)


@api_router.get("/service-order", response_model=List[str])
async def get_service_order():
    return await read_order("service_order")


@api_router.put("/service-order", response_model=List[str])
async def set_service_order(payload: ItemOrder, member: dict = Depends(admin_only)):
    return await write_order("service_order", payload, member)


# ---------- Custom event types (the owners add their own event types) ----------
MAX_EVENTS = 20


class EventIn(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    text: str = Field(default="", max_length=400)
    ideas: List[Annotated[str, StringConstraints(min_length=1, max_length=60)]] = Field(default_factory=list, max_length=6)
    styles: List[ShortId] = Field(default_factory=list, max_length=60)


class EventType(EventIn):
    model_config = ConfigDict(extra="ignore")
    id: str


@api_router.get("/events", response_model=List[EventType])
async def list_events():
    return await db.events.find({"is_deleted": False}, {"_id": 0}).sort("created_at", 1).to_list(MAX_EVENTS)


@api_router.put("/events/{event_id}", response_model=EventType)
async def set_event(payload: EventIn, event_id: str = ApiPath(pattern=STYLE_ID_RE), member: dict = Depends(admin_only)):
    data = payload.model_dump()
    data["name"], data["text"] = payload.name.strip(), payload.text.strip()
    if len(data["name"]) < 2:
        raise HTTPException(422, "El tipo de evento necesita un nombre")
    exists = await db.events.find_one({"id": event_id, "is_deleted": False}, {"_id": 1})
    if not exists and await db.events.count_documents({"is_deleted": False}) >= MAX_EVENTS:
        raise HTTPException(422, f"Se pueden agregar hasta {MAX_EVENTS} tipos de evento")
    now = datetime.now(timezone.utc).isoformat()
    await db.events.update_one({"id": event_id},
                               {"$set": {**data, "is_deleted": False, "updated_by": member["user_id"], "updated_at": now},
                                "$setOnInsert": {"created_at": now}}, upsert=True)
    return EventType(id=event_id, **data)


@api_router.delete("/events/{event_id}")
async def remove_event(event_id: str = ApiPath(pattern=STYLE_ID_RE), _: dict = Depends(admin_only)):
    res = await db.events.update_one({"id": event_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Tipo de evento no encontrado")
    return {"ok": True}


# ---------- Custom services (the owners add their own services) ----------
MAX_SERVICES = 20


class ServiceIn(BaseModel):
    title: str = Field(min_length=2, max_length=40)
    text: str = Field(default="", max_length=300)
    includes: List[Annotated[str, StringConstraints(min_length=1, max_length=80)]] = Field(default_factory=list, max_length=8)


class Service(ServiceIn):
    model_config = ConfigDict(extra="ignore")
    id: str


@api_router.get("/services", response_model=List[Service])
async def list_services():
    return await db.services.find({"is_deleted": False}, {"_id": 0}).sort("created_at", 1).to_list(MAX_SERVICES)


@api_router.put("/services/{service_id}", response_model=Service)
async def set_service(payload: ServiceIn, service_id: str = ApiPath(pattern=STYLE_ID_RE), member: dict = Depends(admin_only)):
    data = {"title": payload.title.strip(), "text": payload.text.strip(), "includes": payload.includes}
    if len(data["title"]) < 2:
        raise HTTPException(422, "El servicio necesita un nombre")
    exists = await db.services.find_one({"id": service_id, "is_deleted": False}, {"_id": 1})
    if not exists and await db.services.count_documents({"is_deleted": False}) >= MAX_SERVICES:
        raise HTTPException(422, f"Se pueden agregar hasta {MAX_SERVICES} servicios")
    now = datetime.now(timezone.utc).isoformat()
    await db.services.update_one({"id": service_id},
                                 {"$set": {**data, "is_deleted": False, "updated_by": member["user_id"], "updated_at": now},
                                  "$setOnInsert": {"created_at": now}}, upsert=True)
    return Service(id=service_id, **data)


@api_router.delete("/services/{service_id}")
async def remove_service(service_id: str = ApiPath(pattern=STYLE_ID_RE), _: dict = Depends(admin_only)):
    res = await db.services.update_one({"id": service_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Servicio no encontrado")
    return {"ok": True}


# ---------- Shared moodboards ----------
class MoodboardCreate(BaseModel):
    keys: List[str] = Field(min_length=1, max_length=60)


class Moodboard(MoodboardCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:10])
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@api_router.post("/moodboards", response_model=Moodboard)
async def create_moodboard(payload: MoodboardCreate):
    check_mood_keys(payload.keys)
    board = Moodboard(keys=list(dict.fromkeys(payload.keys)))
    await db.moodboards.insert_one(board.model_dump())
    return board


@api_router.get("/moodboards/{board_id}", response_model=Moodboard)
async def get_moodboard(board_id: str):
    doc = await db.moodboards.find_one({"id": board_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Moodboard no encontrado")
    return doc


# ---------- Scheduled reminders ----------
async def _run_reminders(run_id: str) -> None:
    try:
        sent = await send_due_reminders(db)
        await db.cron_runs.update_one({"run_id": run_id}, {"$set": {"status": "done", "events": sent}})
    except Exception as exc:
        logging.getLogger(__name__).error("event reminders failed: %s", getattr(exc, "detail", exc))
        await db.cron_runs.update_one({"run_id": run_id}, {"$set": {"status": "failed"}})


@api_router.post("/cron/event-reminders", status_code=202)
async def cron_event_reminders(background: BackgroundTasks, authorization: str = Header(default=""),
                               x_webhook_id: str = Header(default="")):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    secret = os.environ.get("WEBHOOK_CRON_SECRET", "")
    token = authorization[7:] if authorization.lower().startswith("bearer ") else ""
    if not secret or not token or not hmac.compare_digest(token.encode(), secret.encode()):
        raise HTTPException(401, "Unauthorized")
    run_id = x_webhook_id or uuid.uuid4().hex
    try:
        await db.cron_runs.insert_one({"run_id": run_id, "job": "event-reminders", "status": "queued",
                                       "created_at": datetime.now(timezone.utc).isoformat()})
    except DuplicateKeyError:
        return {"status": "duplicate"}
    background.add_task(_run_reminders, run_id)
    return {"status": "accepted"}


# ---------- Testimonials ----------
class TestimonialCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    event: str = Field(min_length=2, max_length=80)
    text: str = Field(min_length=10, max_length=600)


class Testimonial(TestimonialCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:10])
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@api_router.get("/testimonials", response_model=List[Testimonial])
async def list_testimonials():
    return await db.testimonials.find({"is_deleted": False}, {"_id": 0}).sort("created_at", -1).to_list(200)


@api_router.post("/testimonials", response_model=Testimonial)
async def create_testimonial(payload: TestimonialCreate, _: dict = Depends(admin_only)):
    item = Testimonial(**{k: v.strip() for k, v in payload.model_dump().items()})
    await db.testimonials.insert_one({**item.model_dump(), "is_deleted": False})
    return item


@api_router.delete("/testimonials/{item_id}")
async def remove_testimonial(item_id: str, _: dict = Depends(admin_only)):
    res = await db.testimonials.update_one({"id": item_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.matched_count:
        raise HTTPException(404, "Opinión no encontrada")
    return {"ok": True}


# ---------- Packages (the owners group several services into one offer) ----------
MAX_PACKAGES = 12


class PackageIn(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    text: str = Field(default="", max_length=300)
    services: List[ShortId] = Field(min_length=2, max_length=20)


class Package(PackageIn):
    model_config = ConfigDict(extra="ignore")
    id: str


@api_router.get("/packages", response_model=List[Package])
async def list_packages():
    return await db.packages.find({"is_deleted": False}, {"_id": 0}).sort("created_at", 1).to_list(MAX_PACKAGES)


@api_router.put("/packages/{package_id}", response_model=Package)
async def set_package(payload: PackageIn, package_id: str = ApiPath(pattern=STYLE_ID_RE), member: dict = Depends(admin_only)):
    data = {"name": payload.name.strip(), "text": payload.text.strip(), "services": list(dict.fromkeys(payload.services))}
    if len(data["name"]) < 2 or len(data["services"]) < 2:
        raise HTTPException(422, "El paquete necesita un nombre y al menos dos servicios")
    exists = await db.packages.find_one({"id": package_id, "is_deleted": False}, {"_id": 1})
    if not exists and await db.packages.count_documents({"is_deleted": False}) >= MAX_PACKAGES:
        raise HTTPException(422, f"Se pueden armar hasta {MAX_PACKAGES} paquetes")
    now = datetime.now(timezone.utc).isoformat()
    await db.packages.update_one({"id": package_id},
                                 {"$set": {**data, "is_deleted": False, "updated_by": member["user_id"], "updated_at": now},
                                  "$setOnInsert": {"created_at": now}}, upsert=True)
    return Package(id=package_id, **data)


@api_router.delete("/packages/{package_id}")
async def remove_package(package_id: str = ApiPath(pattern=STYLE_ID_RE), _: dict = Depends(admin_only)):
    res = await db.packages.update_one({"id": package_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if not res.modified_count:
        raise HTTPException(404, "Paquete no encontrado")
    return {"ok": True}


app.include_router(api_router)
app.include_router(clerk_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
