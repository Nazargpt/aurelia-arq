"""Photo gallery routes: admin-only upload/delete, public list/file, soft delete."""
import asyncio
import base64

import httpx

import server

PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")


async def _flow():
    transport = httpx.ASGITransport(app=server.app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        files = {"file": ("TEST_pixel.png", PNG, "image/png")}
        form = {"title": "TEST_foto", "category": "Casamientos"}
        assert (await c.post("/api/photos", files=files, data=form)).status_code == 401
        assert (await c.delete("/api/photos/nope")).status_code == 401

        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            bad = await c.post("/api/photos", files={"file": ("x.txt", b"hi", "text/plain")}, data=form)
            assert bad.status_code == 415
            up = await c.post("/api/photos", files=files, data=form)
            assert up.status_code == 200, up.text
            pid = up.json()["id"]
            assert "storage_path" not in up.json()
            assert any(p["id"] == pid for p in (await c.get("/api/photos")).json())
            f = await c.get(f"/api/photos/{pid}/file")
            assert f.status_code == 200 and f.content == PNG and f.headers["content-type"] == "image/png"
            assert (await c.delete(f"/api/photos/{pid}")).status_code == 200
            assert all(p["id"] != pid for p in (await c.get("/api/photos")).json())
            assert (await c.get(f"/api/photos/{pid}/file")).status_code == 404
        finally:
            server.app.dependency_overrides.clear()


def test_photo_flow():
    asyncio.run(_flow())
