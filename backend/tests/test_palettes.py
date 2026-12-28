"""Palettes: admin-only add/edit/remove, public list, validation, soft delete."""
import httpx

import server

PID = "ptest0001"
BODY = {"name": "TEST Lavanda", "colors": ["#AABBCC", "#112233", "#FFFFFF"], "mood": "TEST suave"}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/palettes/{PID}", json=BODY)).status_code == 401
        assert (await c.delete(f"/api/palettes/{PID}")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/palettes/Bad_Id", json=BODY)).status_code == 422
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "colors": ["red", "#112233", "#FFFFFF"]})).status_code == 422
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "colors": ["#112233"]})).status_code == 422
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "colors": ["#112233"] * 7})).status_code == 422
            five = ["#112233", "#FFFFFF", "#AABBCC", "#000000", "#C8A46A"]
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "colors": five})).json()["colors"] == five
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "colors": five[:2]})).json()["colors"] == five[:2]
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "name": " "})).status_code == 422
            made = await c.put(f"/api/palettes/{PID}", json=BODY)
            assert made.status_code == 200 and made.json() == {"id": PID, **BODY}
            assert (await c.put(f"/api/palettes/{PID}", json={**BODY, "name": "TEST Lila"})).status_code == 200
            mine = [p for p in (await c.get("/api/palettes")).json() if p["id"] == PID]
            assert mine == [{"id": PID, **BODY, "name": "TEST Lila"}]
            assert (await c.delete(f"/api/palettes/{PID}")).status_code == 200
            assert all(p["id"] != PID for p in (await c.get("/api/palettes")).json())
            assert (await c.delete(f"/api/palettes/{PID}")).status_code == 404
        finally:
            server.app.dependency_overrides.clear()


def test_palettes(run):
    run(_flow())
