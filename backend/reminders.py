"""Daily reminder email to the owners about confirmed (señado) events coming up.

One digest per run: events 3 days away or closer get a "3d" reminder once, and events
tomorrow or today get a "1d" reminder once, so a missed run is caught up on the next one."""
import logging
import os
from datetime import datetime, timedelta
from html import escape
from zoneinfo import ZoneInfo

try:
    from backend.emailer import EMAIL_FROM_NAME, send_email
except ModuleNotFoundError:
    from emailer import EMAIL_FROM_NAME, send_email

logger = logging.getLogger(__name__)
TZ = ZoneInfo("America/Argentina/Buenos_Aires")
OWNERS = {"guada": "Guada", "juli": "Juli"}
MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
WEEKDAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]


def owner_emails() -> list[str]:
    return [e.strip() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if "@" in e]


def _when(days: int) -> str:
    return {0: "hoy", 1: "mañana"}.get(days, f"en {days} días")


def _row(label: str, value) -> str:
    if value in (None, "", []):
        return ""
    return (f'<tr><td style="padding:4px 16px 4px 0;color:#8C8275;font-size:13px;vertical-align:top;white-space:nowrap">{escape(label)}</td>'
            f'<td style="padding:4px 0;color:#191816;font-size:14px">{escape(str(value))}</td></tr>')


def _event_html(q: dict, days: int) -> str:
    d = datetime.strptime(q["event_date"], "%Y-%m-%d")
    date = f"{WEEKDAYS[d.weekday()]} {d.day} de {MONTHS[d.month - 1]}"
    hours = f'{q["event_time"]}{" a " + q["event_end"] if q.get("event_end") else ""} hs' if q.get("event_time") else "a confirmar"
    rows = "".join([
        _row("Fecha", f"{date} ({_when(days)})"), _row("Horario", hours), _row("Evento", q.get("event_type")),
        _row("Zona", q.get("zone")), _row("Invitados", q.get("guests")),
        _row("Servicios", ", ".join(q.get("services") or [])), _row("Estilo", q.get("style")), _row("Paleta", q.get("palette")),
        _row("Teléfono", q.get("phone")), _row("Email", q.get("email")), _row("Responsable", OWNERS.get(q.get("responsable"))),
        _row("Ideas del cliente", q.get("message")), _row("Notas internas", q.get("notes")), _row("Pedido", f'#{q["id"]}'),
    ])
    return (f'<tr><td style="padding:20px 0;border-top:1px solid #D8CFBC">'
            f'<p style="margin:0 0 10px;font-family:Georgia,serif;font-size:22px;color:#3E1E28">{escape(q["name"])}</p>'
            f'<table role="presentation" cellpadding="0" cellspacing="0">{rows}</table></td></tr>')


def build_email(events: list[tuple[dict, int]]) -> tuple[str, str]:
    n = len(events)
    subject = (f'Recordatorio: {events[0][0]["name"]} es {_when(events[0][1])}' if n == 1
               else f"Recordatorio: {n} eventos señados en los próximos días")
    body = "".join(_event_html(q, days) for q, days in events)
    html = (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5"><tr><td align="center" style="padding:32px 16px">'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Arial,sans-serif">'
            f'<tr><td style="padding-bottom:20px"><p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#8C8275">Agenda del estudio</p>'
            f'<p style="margin:8px 0 0;font-family:Georgia,serif;font-size:26px;color:#3E1E28">{"Se viene un evento" if n == 1 else "Se vienen estos eventos"}</p></td></tr>'
            f'{body}'
            f'<tr><td style="padding-top:20px;border-top:1px solid #D8CFBC;font-size:12px;color:#8C8275">Enviado por {escape(EMAIL_FROM_NAME)} a las responsables del estudio. '
            f'Los datos completos están en el panel, pestaña Agenda.</td></tr></table></td></tr></table>')
    return subject, html


async def send_due_reminders(db) -> int:
    """Email the owners about upcoming confirmed events that still need a reminder. Returns events included."""
    to = owner_emails()
    if not to:
        logger.warning("Reminders skipped: ADMIN_EMAIL is empty")
        return 0
    today = datetime.now(TZ).date()
    window = {"$gte": today.isoformat(), "$lte": (today + timedelta(days=3)).isoformat()}
    quotes = await db.quotes.find({"status": "senado", "event_date": window}, {"_id": 0}).sort("event_date", 1).to_list(100)
    due = []
    for q in quotes:
        days = (datetime.strptime(q["event_date"], "%Y-%m-%d").date() - today).days
        tag = "1d" if days <= 1 else "3d"
        if tag not in (q.get("reminders_sent") or []):
            due.append((q, days, tag))
    if not due:
        return 0
    subject, html = build_email([(q, days) for q, days, _ in due])
    key = "reminder-" + today.isoformat() + "-" + "-".join(sorted(f'{q["id"]}{tag}' for q, _, tag in due))
    await send_email(to=to, subject=subject, html=html, idempotency_key=key[:200])
    for q, _, tag in due:
        # A "1d" reminder also covers the earlier one.
        await db.quotes.update_one({"id": q["id"]}, {"$addToSet": {"reminders_sent": {"$each": ["3d", tag]}}})
    return len(due)
