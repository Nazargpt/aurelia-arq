"""Section media: admin-only chunked upload replaces a slot, public list/file with ranges, restore = soft delete."""
import base64
import uuid

import httpx

import server

PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
SLOT = "test-slot"


async def _send(c, data, ctype, pieces):
    uid, size = uuid.uuid4().hex, -(-len(data) // pieces)
    for i in range(pieces):
        r = await c.post(f"/api/media/{SLOT}/chunk", files={"file": ("part", data[i * size:(i + 1) * size], "application/octet-stream")},
                         data={"upload_id": uid, "index": i, "total": pieces, "content_type": ctype})
    return r


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await _send(c, PNG, "image/png", 1)).status_code == 401
        assert (await c.delete(f"/api/media/{SLOT}")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await _send(c, b"x", "text/plain", 1)).status_code == 415
            assert (await c.post("/api/media/Bad_Slot/chunk", files={"file": ("p", b"x")}, data={"upload_id": "a" * 32, "index": 0, "total": 1, "content_type": "image/png"})).status_code == 422
            first = await _send(c, PNG, "image/png", 1)
            assert first.status_code == 200 and first.json()["item"]["kind"] == "image"
            video = b"0123456789" * 50
            second = await _send(c, video, "video/mp4", 3)
            vid = second.json()["item"]["id"]
            mine = [m for m in (await c.get("/api/media")).json() if m["slot"] == SLOT]
            assert [m["id"] for m in mine] == [vid] and mine[0]["kind"] == "video" and "storage_path" not in mine[0]
            full = await c.get(f"/api/media/{vid}/file")
            assert full.content == video and full.headers["content-type"] == "video/mp4"
            part = await c.get(f"/api/media/{vid}/file", headers={"Range": "bytes=10-19"})
            assert part.status_code == 206 and part.content == b"0123456789" and part.headers["content-range"] == "bytes 10-19/500"
            assert await server.db.media_chunks.count_documents({"owner_id": "TEST_admin"}) == 0
            assert (await c.delete(f"/api/media/{SLOT}")).status_code == 200
            assert all(m["slot"] != SLOT for m in (await c.get("/api/media")).json())
            assert (await c.get(f"/api/media/{vid}/file")).status_code == 404
            assert (await c.delete(f"/api/media/{SLOT}")).status_code == 404
        finally:
            server.app.dependency_overrides.clear()


def test_media(run):
    run(_flow())
