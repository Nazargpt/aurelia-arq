"""Shared moodboards: public create/read, only catalogue keys accepted."""

import httpx

import server


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.post("/api/moodboards", json={"keys": []})).status_code == 422
        assert (await c.post("/api/moodboards", json={"keys": ["https://evil.example/x.png"]})).status_code == 422
        r = await c.post("/api/moodboards", json={"keys": ["estilo-glam", "evento-quince", "estilo-glam"]})
        assert r.status_code == 200, r.text
        got = await c.get(f"/api/moodboards/{r.json()['id']}")
        assert got.status_code == 200 and got.json()["keys"] == ["estilo-glam", "evento-quince"]
        assert (await c.get("/api/moodboards/nope")).status_code == 404


def test_moodboard_flow(run):
    run(_flow())
