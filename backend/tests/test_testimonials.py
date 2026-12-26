"""Testimonials: admin-only create/delete, public list, soft delete. Quotes keep the client's moodboard keys."""
import httpx

import server

BODY = {"name": "TEST_Sofia", "event": "Casamientos", "text": "TEST una opinion de prueba suficientemente larga"}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.post("/api/testimonials", json=BODY)).status_code == 401
        assert (await c.delete("/api/testimonials/nope")).status_code == 401
        server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
        try:
            assert (await c.post("/api/testimonials", json={**BODY, "text": "corta"})).status_code == 422
            made = await c.post("/api/testimonials", json=BODY)
            assert made.status_code == 200, made.text
            tid = made.json()["id"]
            assert any(t["id"] == tid for t in (await c.get("/api/testimonials")).json())
            assert (await c.delete(f"/api/testimonials/{tid}")).status_code == 200
            assert all(t["id"] != tid for t in (await c.get("/api/testimonials")).json())

            quote = {"name": "TEST_Mood", "phone": "1100000000", "event_type": "15 años", "zone": "CABA", "responsable": "guada"}
            assert (await c.post("/api/quotes", json={**quote, "moodboard": ["http://evil"]})).status_code == 422
            ok = await c.post("/api/quotes", json={**quote, "moodboard": ["estilo-glam", "evento-quince"]})
            assert ok.status_code == 200 and ok.json()["moodboard"] == ["estilo-glam", "evento-quince"]
            listed = (await c.get("/api/quotes")).json()
            assert next(q for q in listed if q["id"] == ok.json()["id"])["moodboard"] == ["estilo-glam", "evento-quince"]
            await server.db.quotes.delete_one({"id": ok.json()["id"], "name": "TEST_Mood"})
        finally:
            server.app.dependency_overrides.clear()


def test_testimonial_and_quote_moodboard(run):
    run(_flow())
