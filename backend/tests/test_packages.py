"""Service packages: admin-only writes, public read, validation, soft delete. Quotes keep the package name."""
import httpx

import server

PID = "xtestpkg01"
BODY = {"name": "TEST Boda completa", "text": "TEST descripcion", "services": ["decoracion", "flores", "iluminacion"]}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.put(f"/api/packages/{PID}", json=BODY)).status_code == 401
        assert (await c.delete(f"/api/packages/{PID}")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.put("/api/packages/boda", json=BODY)).status_code == 422  # ids come from the panel
            assert (await c.put(f"/api/packages/{PID}", json={**BODY, "services": ["flores"]})).status_code == 422
            assert (await c.put(f"/api/packages/{PID}", json={**BODY, "services": ["flores", "flores"]})).status_code == 422
            assert (await c.put(f"/api/packages/{PID}", json={**BODY, "name": " x "})).status_code == 422
            made = await c.put(f"/api/packages/{PID}", json=BODY)
            assert made.status_code == 200 and made.json() == {"id": PID, **BODY}
            assert [x for x in (await c.get("/api/packages")).json() if x["id"] == PID] == [{"id": PID, **BODY}]
            assert (await c.delete(f"/api/packages/{PID}")).status_code == 200
            assert all(x["id"] != PID for x in (await c.get("/api/packages")).json())
            assert (await c.delete(f"/api/packages/{PID}")).status_code == 404

            quote = {"name": "TEST_Pkg", "phone": "1100000000", "event_type": "Casamientos", "zone": "CABA", "responsable": "guada",
                     "services": BODY["services"], "package": BODY["name"]}
            ok = await c.post("/api/quotes", json=quote)
            assert ok.status_code == 200 and ok.json()["package"] == BODY["name"]
            await server.db.quotes.delete_one({"id": ok.json()["id"], "name": "TEST_Pkg"})
        finally:
            server.app.dependency_overrides.clear()


def test_packages(run):
    run(_flow())
