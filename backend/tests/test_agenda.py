"""Agenda: only confirmed (señado) events make a date taken; the public answer carries hours, never names."""
import httpx

import server

DATE = "2031-03-15"
QUOTE = {"name": "TEST_Agenda", "phone": "1100000000", "event_type": "15 años", "zone": "CABA", "responsable": "juli",
         "event_date": DATE, "event_time": "20:00", "event_end": "02:00"}


async def _flow():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        assert (await c.get("/api/availability", params={"date": "15/03/2031"})).status_code == 422
        assert (await c.post("/api/quotes", json={**QUOTE, "event_time": "25:00"})).status_code == 422
        qid = (await c.post("/api/quotes", json=QUOTE)).json()["id"]
        try:
            assert (await c.get("/api/availability", params={"date": DATE})).json()["taken"] is False
            assert (await c.patch(f"/api/quotes/{qid}", json={"status": "senado"})).status_code == 401
            server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
            r = await c.patch(f"/api/quotes/{qid}", json={"status": "senado", "event_time": "21:00"})
            assert r.status_code == 200 and r.json()["event_time"] == "21:00"
            got = (await c.get("/api/availability", params={"date": DATE})).json()
            assert got == {"date": DATE, "taken": True, "slots": [{"start": "21:00", "end": "02:00"}], "blocked": False}
            assert (await c.get("/api/availability", params={"date": "2031-03-16"})).json()["taken"] is False
        finally:
            server.app.dependency_overrides.clear()
            await server.db.quotes.delete_one({"id": qid, "name": "TEST_Agenda"})


def test_agenda(run):
    run(_flow())


async def _checklist():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
        qid = (await c.post("/api/quotes", json=QUOTE)).json()["id"]
        items = [{"id": "a", "text": "Flores encargadas", "done": True}, {"id": "b", "text": "Montaje", "done": False}]
        try:
            assert (await c.patch(f"/api/quotes/{qid}", json={"checklist": items})).status_code == 401
            server.app.dependency_overrides[server.admin_only] = lambda: {"user_id": "TEST_admin", "role": "admin"}
            assert (await c.patch(f"/api/quotes/{qid}", json={"checklist": [{"id": "a", "text": ""}]})).status_code == 422
            r = await c.patch(f"/api/quotes/{qid}", json={"checklist": items})
            assert r.status_code == 200 and r.json()["checklist"] == items
            listed = next(q for q in (await c.get("/api/quotes")).json() if q["id"] == qid)
            assert listed["checklist"] == items
        finally:
            server.app.dependency_overrides.clear()
            await server.db.quotes.delete_one({"id": qid, "name": "TEST_Agenda"})


def test_checklist(run):
    run(_checklist())
