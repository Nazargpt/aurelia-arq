"""Custom catalogue styles: admin-only add/edit/remove, public list, validation, soft delete."""
import httpx

import server

SID = "xtest00001"
BODY = {"name": "TEST Nórdico", "mood": "TEST madera clara", "furniture": ["TEST Mesa", "TEST Silla"], "items": ["TEST Velas"],
        "palettes": ["sage", "ivory"], "para": ["casamientos"]}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/styles/{SID}", json=BODY)).status_code == 401
        assert (await c.delete(f"/api/styles/{SID}")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/styles/minimal", json=BODY)).status_code == 422  # ids of the site's own styles are reserved
            assert (await c.put(f"/api/styles/{SID}", json={**BODY, "palettes": []})).status_code == 422
            assert (await c.put(f"/api/styles/{SID}", json={**BODY, "para": ["Bad Id"]})).status_code == 422
            assert (await c.put(f"/api/styles/{SID}", json={**BODY, "name": "x"})).status_code == 422
            made = await c.put(f"/api/styles/{SID}", json=BODY)
            assert made.status_code == 200 and made.json() == {"id": SID, **BODY}
            assert (await c.put(f"/api/styles/{SID}", json={**BODY, "name": "TEST Escandinavo"})).status_code == 200
            mine = [s for s in (await c.get("/api/styles")).json() if s["id"] == SID]
            assert mine == [{"id": SID, **BODY, "name": "TEST Escandinavo"}]
            assert (await c.delete(f"/api/styles/{SID}")).status_code == 200
            assert all(s["id"] != SID for s in (await c.get("/api/styles")).json())
            assert (await c.delete(f"/api/styles/{SID}")).status_code == 404
        finally:
            server.app.dependency_overrides.clear()


def test_styles(run):
    run(_flow())
