import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { OWNERS } from "../site/content";
import { checklistOf } from "./Checklist";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const hours = (q) => (q.event_time ? `${q.event_time}${q.event_end ? ` a ${q.event_end}` : ""} hs` : "Horario a confirmar");
const shortDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });
const longDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });

const EventRow = ({ q, showDate }) => (
  <li data-testid={`agenda-event-${q.id}`} className="bg-white border border-sand rounded-2xl p-5">
    {showDate && <p className="eyebrow !text-[0.62rem] text-taupe mb-2">{longDate(q.event_date)}</p>}
    <p className="font-mono-x text-sm text-plum">{hours(q)}</p>
    <p className="font-display text-2xl text-plum mt-1">{q.name}</p>
    <p className="text-sm text-ink/75 mt-1">{q.event_type} · {q.zone}{q.guests ? ` · ${q.guests} invitados` : ""} · {OWNERS[q.responsable]?.short}</p>
    <p data-testid={`agenda-checklist-${q.id}`} className="eyebrow !text-[0.6rem] text-taupe mt-3">Checklist {checklistOf(q).filter((i) => i.done).length}/{checklistOf(q).length}</p>
  </li>
);

// Calendar of confirmed (señado) events. Dates and hours are edited on each request card.
export const Agenda = ({ quotes, auth }) => {
  const [blocks, setBlocks] = useState([]);
  const [nb, setNb] = useState({ start: "", end: "", reason: "" });

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API}/blocks`, await auth());
        setBlocks(Array.isArray(res.data) ? res.data : []);
      } catch { toast.error("No se pudieron cargar los días bloqueados"); }
    })();
  }, [auth]);

  const blockFor = (d) => blocks.find((b) => b.start <= d && d <= b.end);

  const addBlock = async (e) => {
    e.preventDefault();
    const body = { ...nb, end: nb.end || nb.start };
    if (!body.start || body.end < body.start) return toast.error("Elegí la fecha de inicio (y una de fin posterior).");
    try {
      const res = await axios.post(`${API}/blocks`, body, await auth());
      setBlocks((all) => [...all, res.data].sort((a, b) => a.start.localeCompare(b.start)));
      setNb({ start: "", end: "", reason: "" });
      toast.success("Días bloqueados");
    } catch { toast.error("No se pudo guardar el bloqueo"); }
  };

  const removeBlock = async (b) => {
    try {
      await axios.delete(`${API}/blocks/${b.id}`, await auth());
      setBlocks((all) => all.filter((x) => x.id !== b.id));
      toast.success("Bloqueo quitado");
    } catch { toast.error("No se pudo quitar el bloqueo"); }
  };

  const today = new Date();
  const todayIso = iso(today.getFullYear(), today.getMonth(), today.getDate());
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [day, setDay] = useState(null);

  const booked = useMemo(() => quotes.filter((q) => q.status === "senado"), [quotes]);
  const dated = useMemo(() => booked.filter((q) => q.event_date).sort((a, b) => `${a.event_date}${a.event_time || ""}`.localeCompare(`${b.event_date}${b.event_time || ""}`)), [booked]);
  const undated = booked.filter((q) => !q.event_date);
  const byDay = useMemo(() => dated.reduce((acc, q) => ({ ...acc, [q.event_date]: [...(acc[q.event_date] || []), q] }), {}), [dated]);

  const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const total = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const move = (n) => { setDay(null); setView(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; }); };
  const list = day ? byDay[day] || [] : dated.filter((q) => q.event_date >= todayIso);

  return (
    <div data-testid="agenda" className="grid lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7">
        <div className="flex items-center justify-between mb-5">
          <h2 data-testid="agenda-month" className="font-display text-3xl text-plum first-letter:uppercase">{new Date(view.y, view.m, 1).toLocaleDateString("es-AR", { month: "long", year: "numeric" })}</h2>
          <div className="flex gap-2">
            <button data-testid="agenda-prev" onClick={() => move(-1)} aria-label="Mes anterior" className="w-10 h-10 rounded-full border border-sand flex items-center justify-center hover:border-plum"><ChevronLeft size={16} /></button>
            <button data-testid="agenda-next" onClick={() => move(1)} aria-label="Mes siguiente" className="w-10 h-10 rounded-full border border-sand flex items-center justify-center hover:border-plum"><ChevronRight size={16} /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-px bg-sand border border-sand">
          {DAYS.map((d) => <div key={d} className="bg-cream eyebrow !text-[0.6rem] text-taupe text-center py-2">{d}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} className="bg-ivory min-h-[72px]" />;
            const key = iso(view.y, view.m, d);
            const events = byDay[key] || [];
            const on = day === key;
            const block = blockFor(key);
            return (
              <button key={key} data-testid={`agenda-day-${key}`} onClick={() => { setDay(on ? null : key); if (!on) setNb((n) => ({ ...n, start: key, end: key })); }} className={`min-h-[72px] p-2 text-left align-top transition-colors ${on ? "bg-plum text-ivory" : events.length ? "bg-champagne/40 hover:bg-champagne/70" : block ? "bg-sand/70 hover:bg-sand" : "bg-white hover:bg-cream"}`}>
                <span className={`text-sm ${key === todayIso ? "underline underline-offset-4 font-medium" : ""}`}>{d}</span>
                {events.map((q) => <span key={q.id} className={`block text-[0.68rem] leading-tight mt-1 truncate ${on ? "text-champagne" : "text-plum"}`}>{q.event_time || "—"} {q.name}</span>)}
                {block && <span data-testid={`agenda-blocked-${key}`} className={`block text-[0.68rem] leading-tight mt-1 truncate ${on ? "text-ivory/80" : "text-taupe"}`}>No disponible</span>}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-ink/70 mt-4">Se muestran los pedidos en estado “Señado”. La fecha y el horario se editan en cada pedido. Los clientes ven en el formulario que ese día ya hay un evento y su horario, sin nombres.</p>
      </div>
      <div className="lg:col-span-5">
        {day && blockFor(day) && <p data-testid="agenda-day-blocked" className="mb-4 border border-sand bg-sand/40 px-4 py-3 text-sm text-ink/80">Día bloqueado{blockFor(day).reason ? `: ${blockFor(day).reason}` : ""}</p>}
        <p className="eyebrow text-taupe mb-4">{day ? longDate(day) : "Próximos eventos señados"}</p>
        {list.length === 0 && <p data-testid="agenda-empty" className="text-ink/70">{day ? "No hay eventos señados ese día." : "Todavía no hay eventos señados con fecha."}</p>}
        <ul className="grid gap-3">{list.map((q) => <EventRow key={q.id} q={q} showDate={!day} />)}</ul>
        <div className="mt-10 pt-8 border-t border-sand">
          <p className="eyebrow text-taupe mb-2">Días no disponibles</p>
          <p className="text-sm text-ink/70 mb-4">Vacaciones, exámenes o descanso. El cliente ve “fecha no disponible” en el formulario, sin el motivo.</p>
          <form data-testid="block-form" onSubmit={addBlock} className="grid grid-cols-2 gap-3">
            <label><span className="block text-[0.7rem] text-taupe mb-1">Desde</span><input data-testid="block-start" type="date" value={nb.start} onChange={(e) => setNb({ ...nb, start: e.target.value })} className="w-full border border-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-plum" /></label>
            <label><span className="block text-[0.7rem] text-taupe mb-1">Hasta (opcional)</span><input data-testid="block-end" type="date" value={nb.end} min={nb.start} onChange={(e) => setNb({ ...nb, end: e.target.value })} className="w-full border border-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-plum" /></label>
            <input data-testid="block-reason" value={nb.reason} maxLength={120} onChange={(e) => setNb({ ...nb, reason: e.target.value })} placeholder="Motivo (solo lo ven ustedes)" className="col-span-2 border border-sand bg-white px-3 py-2.5 text-sm outline-none focus:border-plum" />
            <button data-testid="block-submit" className="col-span-2 eyebrow bg-plum text-ivory px-5 py-3.5 rounded-full hover:bg-ocean transition-colors">Bloquear días</button>
          </form>
          <ul className="mt-5 divide-y divide-sand">
            {blocks.map((b) => (
              <li key={b.id} data-testid={`block-item-${b.id}`} className="py-3 flex items-center justify-between gap-3 text-sm">
                <span><span className="text-plum">{shortDate(b.start)}{b.end !== b.start ? ` → ${shortDate(b.end)}` : ""}</span>{b.reason && <span className="text-ink/70"> · {b.reason}</span>}</span>
                <button data-testid={`block-delete-${b.id}`} onClick={() => removeBlock(b)} aria-label="Quitar bloqueo" className="p-2 text-taupe hover:text-plum"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        </div>
        {!day && undated.length > 0 && (
          <div data-testid="agenda-undated" className="mt-8">
            <p className="eyebrow text-taupe mb-3">Señados sin fecha cargada</p>
            <ul className="text-sm text-ink/80 space-y-1">{undated.map((q) => <li key={q.id}>{q.name} · {q.event_type}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
};
