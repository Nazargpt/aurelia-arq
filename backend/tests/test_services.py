"""Custom services: admin-only writes, public read, validation, soft delete."""
import httpx

import server

SID = "xtestsvc01"
BODY = {"title": "TEST Candy bar", "text": "TEST descripcion", "includes": ["TEST Mesa", "TEST Souvenirs"]}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/services/{SID}", json=BODY)).status_code == 401
        assert (await c.delete(f"/api/services/{SID}")).status_code == 401
        assert (await c.put("/api/service-order", json={"ids": ["flores"]})).status_code == 401
        before = (await c.get("/api/service-order")).json()
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/services/decoracion", json=BODY)).status_code == 422  # the site's own ids are reserved
            assert (await c.put(f"/api/services/{SID}", json={**BODY, "title": " x "})).status_code == 422
            made = await c.put(f"/api/services/{SID}", json=BODY)
            assert made.status_code == 200 and made.json() == {"id": SID, **BODY}
            assert [s for s in (await c.get("/api/services")).json() if s["id"] == SID] == [{"id": SID, **BODY}]
            assert (await c.delete(f"/api/services/{SID}")).status_code == 200
            assert all(s["id"] != SID for s in (await c.get("/api/services")).json())
            assert (await c.delete(f"/api/services/{SID}")).status_code == 404
            assert (await c.put(f"/api/services/{SID}", json={**BODY, "includes": ["a"] * 9})).status_code == 422

            assert (await c.put("/api/service-order", json={"ids": ["Bad Id"]})).status_code == 422
            assert (await c.put("/api/service-order", json={"ids": ["flores", "mesas", "flores"]})).json() == ["flores", "mesas"]
            assert (await c.get("/api/service-order")).json() == ["flores", "mesas"]
            assert (await c.put("/api/service-order", json={"ids": before})).json() == before
        finally:
            server.app.dependency_overrides.clear()


def test_services(run):
    run(_flow())
