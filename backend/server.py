import asyncio
from contextlib import suppress
from fastapi import FastAPI, APIRouter, Depends, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel, ReturnDocument
from pymongo.errors import DuplicateKeyError
import os
import logging
import requests
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Literal, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

try:
    from backend.clerk_auth import clerk_router, require_user
except ModuleNotFoundError:
    from clerk_auth import clerk_router, require_user

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

INDEXES: dict[str, list[IndexModel]] = {
    "quotes": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
    ],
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

# ---------- Quotes ----------
STATUSES = ["nuevo", "en_contacto", "presupuesto_enviado", "senado", "realizado", "descartado"]


class QuoteCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40)
    email: Optional[str] = Field(default="", max_length=160)
    event_type: str = Field(max_length=60)
    event_date: Optional[str] = Field(default="", max_length=40)
    guests: Optional[int] = Field(default=None, ge=1, le=100000)
    zone: str = Field(max_length=60)
    services: List[str] = Field(default_factory=list, max_length=20)
    palette: Optional[str] = Field(default="", max_length=40)
    style: Optional[str] = Field(default="", max_length=40)
    message: Optional[str] = Field(default="", max_length=2000)
    responsable: Literal["guada", "juli"]


class Quote(QuoteCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8].upper())
    status: str = "nuevo"
    notes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class QuoteUpdate(BaseModel):
    status: Optional[Literal["nuevo", "en_contacto", "presupuesto_enviado", "senado", "realizado", "descartado"]] = None
    notes: Optional[str] = Field(default=None, max_length=4000)


@api_router.get("/")
async def root():
    return {"message": "Guada & Juli API"}


@api_router.post("/quotes", response_model=Quote)
async def create_quote(payload: QuoteCreate):
    quote = Quote(**payload.model_dump())
    await db.quotes.insert_one(quote.model_dump())
    return quote


@api_router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "role": member["role"]}


@api_router.get("/quotes", response_model=List[Quote])
async def list_quotes(_: dict = Depends(require_role("admin"))):
    return await db.quotes.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)


@api_router.patch("/quotes/{quote_id}", response_model=Quote)
async def update_quote(quote_id: str, payload: QuoteUpdate, _: dict = Depends(require_role("admin"))):
    changes = payload.model_dump(exclude_none=True)
    if not changes:
        raise HTTPException(status_code=400, detail="Nada para actualizar")
    doc = await db.quotes.find_one_and_update({"id": quote_id}, {"$set": changes},
                                              projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return doc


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
