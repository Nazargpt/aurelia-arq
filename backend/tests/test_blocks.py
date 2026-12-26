"""Blocked dates: admin-only management; public availability says blocked without the reason."""
import httpx

import server


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        body = {"start": "2032-07-10", "end": "2032-07-20", "reason": "TEST_vacaciones"}
        assert (await c.post("/api/blocks", json=body)).status_code == 401
        assert (await c.get("/api/blocks")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.post("/api/blocks", json={**body, "end": "2032-07-01"})).status_code == 422
            bid = (await c.post("/api/blocks", json=body)).json()["id"]
            assert any(b["id"] == bid for b in (await c.get("/api/blocks")).json())
            inside = (await c.get("/api/availability", params={"date": "2032-07-15"})).json()
            assert inside["blocked"] is True and "TEST_vacaciones" not in str(inside)
            assert (await c.get("/api/availability", params={"date": "2032-07-21"})).json()["blocked"] is False
            assert (await c.delete(f"/api/blocks/{bid}")).status_code == 200
            assert (await c.get("/api/availability", params={"date": "2032-07-15"})).json()["blocked"] is False
        finally:
            server.app.dependency_overrides.clear()


def test_blocks(run):
    run(_flow())
