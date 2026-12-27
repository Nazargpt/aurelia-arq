"""Custom event types and catalogue order: admin-only writes, public reads, validation, soft delete."""
import httpx

import server

EID = "xtestev001"
BODY = {"name": "TEST Aniversarios", "text": "TEST descripcion", "ideas": ["TEST Mesa larga", "TEST Barra"], "styles": ["minimal", "boho"]}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/events/{EID}", json=BODY)).status_code == 401
        assert (await c.delete(f"/api/events/{EID}")).status_code == 401
        assert (await c.put("/api/style-order", json={"ids": ["boho"]})).status_code == 401
        before = (await c.get("/api/style-order")).json()
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/events/casamientos", json=BODY)).status_code == 422  # the site's own ids are reserved
            assert (await c.put(f"/api/events/{EID}", json={**BODY, "name": "x"})).status_code == 422
            assert (await c.put(f"/api/events/{EID}", json={**BODY, "ideas": ["a"] * 7})).status_code == 422
            made = await c.put(f"/api/events/{EID}", json=BODY)
            assert made.status_code == 200 and made.json() == {"id": EID, **BODY}
            assert [e for e in (await c.get("/api/events")).json() if e["id"] == EID] == [{"id": EID, **BODY}]
            assert (await c.delete(f"/api/events/{EID}")).status_code == 200
            assert all(e["id"] != EID for e in (await c.get("/api/events")).json())
            assert (await c.delete(f"/api/events/{EID}")).status_code == 404

            assert (await c.put("/api/style-order", json={"ids": ["Bad Id"]})).status_code == 422
            assert (await c.put("/api/style-order", json={"ids": ["boho", "minimal", "boho"]})).json() == ["boho", "minimal"]
            assert (await c.get("/api/style-order")).json() == ["boho", "minimal"]
            assert (await c.put("/api/style-order", json={"ids": before})).json() == before
        finally:
            server.app.dependency_overrides.clear()


def test_events_and_order(run):
    run(_flow())
