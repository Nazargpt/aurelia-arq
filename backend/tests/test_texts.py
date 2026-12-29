"""Site texts: admin-only edit/restore, public list, validation."""
import httpx

import server

KEY = "test.titulo"


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/texts/{KEY}", json={"value": "Hola"})).status_code == 401
        assert (await c.delete(f"/api/texts/{KEY}")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/texts/Bad_Key", json={"value": "x"})).status_code == 422
            assert (await c.put(f"/api/texts/{KEY}", json={"value": "   "})).json() == {"key": KEY, "value": ""}
            assert (await c.put(f"/api/texts/{KEY}", json={"value": "x" * 4001})).status_code == 422
            assert (await c.put(f"/api/texts/{KEY}", json={"value": "x" * 4000})).status_code == 200
            assert (await c.put(f"/api/texts/{KEY}", json={"value": " TEST uno "})).json() == {"key": KEY, "value": "TEST uno"}
            assert (await c.put(f"/api/texts/{KEY}", json={"value": "TEST dos"})).status_code == 200
            mine = [t for t in (await c.get("/api/texts")).json() if t["key"] == KEY]
            assert mine == [{"key": KEY, "value": "TEST dos"}]
            assert (await c.delete(f"/api/texts/{KEY}")).status_code == 200
            assert all(t["key"] != KEY for t in (await c.get("/api/texts")).json())
            assert (await c.delete(f"/api/texts/{KEY}")).status_code == 404
            assert (await c.put(f"/api/texts/{KEY}", json={"value": "TEST tres"})).status_code == 200
            assert (await c.delete(f"/api/texts/{KEY}")).status_code == 200
        finally:
            server.app.dependency_overrides.clear()


def test_texts(run):
    run(_flow())
