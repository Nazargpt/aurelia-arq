import { useState } from "react";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";
import { Checklist } from "./Checklist";
import { OWNERS } from "../site/content";
import { useContent, usePalettes } from "../site/live";

export const STATUS = {
  nuevo: { label: "Nuevo", cls: "bg-gold/20 text-plum" },
  en_contacto: { label: "En contacto", cls: "bg-sage/20 text-sage" },
  presupuesto_enviado: { label: "Presupuesto enviado", cls: "bg-ocean/15 text-ocean" },
  senado: { label: "Señado", cls: "bg-plum text-ivory" },
  realizado: { label: "Realizado", cls: "bg-sage text-ivory" },
  descartado: { label: "Descartado", cls: "bg-sand text-ink/70" },
};

const waClient = (phone) => {
  const digits = (phone || "").replace(/\D/g, "");
  return `https://wa.me/${digits.startsWith("54") ? digits : `549${digits}`}`;
};

export const QuoteCard = ({ quote: x, onUpdate, resolve }) => {
  const { allServices: SERVICES, allStyles: STYLES } = useContent();
  const PALETTES = usePalettes();
  const [notes, setNotes] = useState(x.notes || "");
  const [when, setWhen] = useState({ event_date: x.event_date || "", event_time: x.event_time || "", event_end: x.event_end || "" });
  const whenInput = (k, type, label) => (
    <label className="flex-1 min-w-[96px]"><span className="block text-[0.7rem] text-taupe mb-1">{label}</span>
      <input data-testid={`quote-${k}-${x.id}`} type={type} value={when[k]} onChange={(e) => setWhen((w) => ({ ...w, [k]: e.target.value }))} className="w-full border border-sand bg-ivory px-2 py-2 text-sm outline-none focus:border-plum" /></label>
  );
  const save = async (changes, msg) => {
    try { await onUpdate(x.id, changes); toast.success(msg); } catch { toast.error("No se pudo guardar"); }
  };
  const svc = (x.services || []).map((id) => SERVICES.find((s) => s.id === id)?.title || id).join(" · ");
  const mood = resolve(x.moodboard || []);
  const pal = PALETTES.find((p) => p.id === x.palette);

  return (
    <article data-testid={`quote-card-${x.id}`} className="bg-white border border-sand rounded-2xl p-6 md:p-8 grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="font-mono-x text-xs text-taupe">#{x.id}</span>
          <span className={`text-xs px-3 py-1 rounded-full ${STATUS[x.status]?.cls}`}>{STATUS[x.status]?.label}</span>
          <span className="text-xs text-taupe">Para {OWNERS[x.responsable]?.short} · {new Date(x.created_at).toLocaleDateString("es-AR")}</span>
        </div>
        <h3 className="font-display text-2xl text-plum">{x.name}</h3>
        <p className="text-sm text-ink/80 mt-1">{x.event_type} · {x.zone}{x.event_date ? ` · ${x.event_date}` : ""}{x.event_time ? ` · ${x.event_time}${x.event_end ? ` a ${x.event_end}` : ""} hs` : ""}{x.guests ? ` · ${x.guests} invitados` : ""}</p>
        {x.package && <p data-testid={`quote-package-${x.id}`} className="text-sm text-plum mt-2">Paquete {x.package}</p>}
        {svc && <p className="text-sm text-ink/70 mt-2">{svc}</p>}
        {x.style && <p data-testid={`quote-style-${x.id}`} className="text-sm text-ink/70 mt-2">Estilo {STYLES.find((s) => s.id === x.style)?.name || x.style}</p>}
        {pal && <p className="text-sm text-ink/70 mt-2 flex items-center gap-2"><span className="w-4 h-4 rounded-full inline-block" style={{ background: pal.swatch }} />Paleta {pal.name}</p>}
        {!pal && x.palette && <p className="text-sm text-ink/70 mt-2">Paleta {x.palette} (anterior)</p>}
        {x.message && <p className="text-sm text-ink/80 mt-3 italic">“{x.message}”</p>}
        {mood.length > 0 && (
          <div data-testid={`quote-moodboard-${x.id}`} className="mt-5">
            <p className="eyebrow !text-[0.62rem] text-taupe mb-2">Moodboard del cliente · {mood.length}</p>
            <ul className="flex gap-3 overflow-x-auto pb-1">
              {mood.map((m) => (
                <li key={m.key} className="shrink-0 w-24">
                  <a href={m.img} target="_blank" rel="noreferrer" className="block aspect-[4/5] overflow-hidden rounded-2xl bg-sand"><img src={m.img} alt={m.name} loading="lazy" className="w-full h-full object-cover" /></a>
                  <span className="block text-[0.7rem] text-taupe mt-1">{m.type}</span>
                  <span className="block text-xs text-plum leading-tight">{m.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm text-ink/70 mt-3">{x.phone}{x.email ? ` · ${x.email}` : ""}</p>
      </div>
      <div className="lg:col-span-5 flex flex-col gap-3">
        <select data-testid={`quote-status-${x.id}`} value={x.status} onChange={(e) => save({ status: e.target.value }, "Estado actualizado")} className="border border-sand bg-ivory px-3 py-3 text-sm outline-none focus:border-plum">
          {Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
        </select>
        <div className="flex flex-wrap items-end gap-2">
          {whenInput("event_date", "date", "Fecha")}{whenInput("event_time", "time", "Desde")}{whenInput("event_end", "time", "Hasta")}
          <button data-testid={`quote-save-when-${x.id}`} onClick={() => save(when, "Fecha y horario guardados")} className="eyebrow !text-[0.62rem] px-3 py-2.5 border border-plum/30 rounded-full hover:border-plum">Guardar</button>
        </div>
        <textarea data-testid={`quote-notes-${x.id}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas internas" className="border border-sand bg-ivory px-3 py-2 text-sm outline-none focus:border-plum resize-none" />
        <div className="flex flex-wrap gap-2">
          <button data-testid={`quote-save-notes-${x.id}`} onClick={() => save({ notes }, "Notas guardadas")} className="eyebrow px-4 py-3 border border-plum/30 rounded-full hover:border-plum">Guardar notas</button>
          <a data-testid={`quote-wa-${x.id}`} href={waClient(x.phone)} target="_blank" rel="noreferrer" className="eyebrow inline-flex items-center gap-2 px-4 py-3 bg-plum text-ivory rounded-full hover:bg-ocean transition-colors"><MessageCircle size={14} /> WhatsApp</a>
        </div>
      </div>
      {(x.status === "senado" || x.status === "realizado") && <Checklist quote={x} onUpdate={onUpdate} />}
    </article>
  );
};
