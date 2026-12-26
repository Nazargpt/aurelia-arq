import { useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Plus, X } from "lucide-react";

const DEFAULT = [
  "Seña recibida", "Visita y relevamiento del lugar", "Moodboard y paleta aprobados", "Proveedores confirmados",
  "Mobiliario reservado", "Flores encargadas", "Tarjetería enviada a imprimir", "Iluminación y sonido coordinados",
  "Cronograma del día enviado al cliente", "Montaje", "Desarme",
];
const MAX = 40;

export const checklistOf = (quote) => (quote.checklist?.length ? quote.checklist : DEFAULT.map((text, i) => ({ id: `base${i}`, text, done: false })));

// Task list for a confirmed event. Starts from the studio's usual tasks; every change is saved on the request.
export const Checklist = ({ quote, onUpdate }) => {
  const [text, setText] = useState("");
  // Local copy so quick consecutive ticks build on each other instead of on a stale server answer.
  const [items, setItems] = useState(() => checklistOf(quote));
  const done = items.filter((i) => i.done).length;

  // Saves go out one at a time, always with the latest list, so a slow request can't undo a newer tick.
  const pending = useRef(null);
  const busy = useRef(false);
  const save = async (next) => {
    setItems(next);
    pending.current = next;
    if (busy.current) return;
    busy.current = true;
    while (pending.current) {
      const list = pending.current;
      pending.current = null;
      try { await onUpdate(quote.id, { checklist: list }); } catch { toast.error("No se pudo guardar el checklist"); }
    }
    busy.current = false;
  };
  const add = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    if (items.length >= MAX) return toast.error(`El checklist admite hasta ${MAX} tareas.`);
    setText("");
    save([...items, { id: `t${Date.now().toString(36)}`, text: t, done: false }]);
  };

  return (
    <div data-testid={`checklist-${quote.id}`} className="lg:col-span-12 border-t border-sand pt-6">
      <div className="flex items-center justify-between gap-4 mb-3">
        <p className="eyebrow !text-[0.62rem] text-taupe">Checklist del evento</p>
        <p data-testid={`checklist-progress-${quote.id}`} className="font-mono-x text-xs text-plum">{done}/{items.length}</p>
      </div>
      <div className="h-px bg-sand mb-4"><div className="h-px bg-plum transition-[width] duration-300" style={{ width: `${(done / items.length) * 100}%` }} /></div>
      <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1">
        {items.map((it) => (
          <li key={it.id} className="group flex items-center gap-3 py-1.5">
            <button data-testid={`checklist-toggle-${quote.id}-${it.id}`} role="checkbox" aria-checked={it.done} aria-label={it.text} onClick={() => save(items.map((i) => (i.id === it.id ? { ...i, done: !i.done } : i)))} className={`shrink-0 w-5 h-5 border flex items-center justify-center transition-colors ${it.done ? "bg-plum border-plum text-ivory" : "border-plum/40 hover:border-plum"}`}>
              {it.done && <Check size={13} />}
            </button>
            <span className={`flex-1 text-sm ${it.done ? "line-through text-taupe" : "text-ink/85"}`}>{it.text}</span>
            <button data-testid={`checklist-remove-${quote.id}-${it.id}`} aria-label={`Quitar tarea: ${it.text}`} onClick={() => save(items.filter((i) => i.id !== it.id))} className="p-1 text-taupe hover:text-plum sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"><X size={14} /></button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2 mt-4 max-w-md">
        <input data-testid={`checklist-new-${quote.id}`} value={text} onChange={(e) => setText(e.target.value)} maxLength={120} placeholder="Agregar tarea" className="flex-1 border border-sand bg-ivory px-3 py-2 text-sm outline-none focus:border-plum" />
        <button data-testid={`checklist-add-${quote.id}`} aria-label="Agregar tarea" className="w-10 h-10 rounded-full bg-plum text-ivory flex items-center justify-center hover:bg-ocean transition-colors"><Plus size={16} /></button>
      </form>
    </div>
  );
};
