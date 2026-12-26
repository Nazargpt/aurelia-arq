"""Event reminders: cron auth + idempotency, due-window logic, one reminder per stage, no real send."""
import os
from datetime import datetime, timedelta

import httpx

import reminders
from email_guard import _assert_safe_email
import server


def _quote(qid, days, **extra):
    day = (datetime.now(reminders.TZ).date() + timedelta(days=days)).isoformat()
    return {"id": qid, "name": f"TEST_Rem <{qid}>", "phone": "11", "event_type": "Casamientos", "zone": "CABA",
            "responsable": "guada", "status": "senado", "event_date": day, "event_time": "20:00", "event_end": "02:00",
            "services": [], "notes": "", "created_at": "2026-01-01T00:00:00+00:00", **extra}


async def _flow(monkeypatch):
    sent = []

    async def fake_send(**kw):
        _assert_safe_email(kw["subject"], kw["html"])
        sent.append(kw)
        return "id"

    monkeypatch.setattr(reminders, "send_email", fake_send)
    monkeypatch.setenv("ADMIN_EMAIL", "delivered@resend.dev")
    ids = ["TESTREM1", "TESTREM2", "TESTREM3", "TESTREM4"]
    await server.db.quotes.delete_many({"id": {"$in": ids}})
    await server.db.quotes.insert_many([
        _quote("TESTREM1", 3), _quote("TESTREM2", 1), _quote("TESTREM3", 5), _quote("TESTREM4", 2, status="nuevo")])
    try:
        assert await reminders.send_due_reminders(server.db) == 2
        assert len(sent) == 1 and sent[0]["to"] == ["delivered@resend.dev"]
        html = sent[0]["html"]
        assert "TEST_Rem &lt;TESTREM1&gt;" in html and "TESTREM2" in html and "TESTREM3" not in html and "TESTREM4" not in html
        assert "20:00 a 02:00 hs" in html and "<a " not in html
        assert await reminders.send_due_reminders(server.db) == 0 and len(sent) == 1
        # Two days later the 3-day event is one day away and gets its second reminder.
        await server.db.quotes.update_one({"id": "TESTREM1"}, {"$set": {"event_date": _quote("x", 1)["event_date"]}})
        assert await reminders.send_due_reminders(server.db) == 1 and "es mañana" in sent[1]["subject"]
        assert await reminders.send_due_reminders(server.db) == 0

        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://test") as c:
            assert (await c.post("/api/cron/event-reminders")).status_code == 401
            assert (await c.post("/api/cron/event-reminders", headers={"Authorization": "Bearer wrong"})).status_code == 401
            h = {"Authorization": f"Bearer {os.environ['WEBHOOK_CRON_SECRET']}", "X-Webhook-Id": "TEST_run_1"}
            await server.db.cron_runs.delete_many({"run_id": "TEST_run_1"})
            first = await c.post("/api/cron/event-reminders", headers=h, json={"event": "schedule.triggered"})
            assert first.status_code == 202 and first.json()["status"] == "accepted"
            assert (await c.post("/api/cron/event-reminders", headers=h)).json()["status"] == "duplicate"
            assert (await server.db.cron_runs.find_one({"run_id": "TEST_run_1"}))["status"] == "done"
    finally:
        await server.db.quotes.delete_many({"id": {"$in": ids}})
        await server.db.cron_runs.delete_many({"run_id": "TEST_run_1"})


def test_reminders(run, monkeypatch):
    run(_flow(monkeypatch))
