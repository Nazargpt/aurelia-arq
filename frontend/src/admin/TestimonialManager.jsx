import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { EVENTS } from "../site/content";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EVENT_OPTIONS = [...EVENTS.map((e) => e.name), "Desfile", "Otro"];
const EMPTY = { name: "", event: EVENT_OPTIONS[0], text: "" };

export const TestimonialManager = ({ auth }) => {
  const [items, setItems] = useState([]);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    axios.get(`${API}/testimonials`).then((res) => setItems(Array.isArray(res.data) ? res.data : [])).catch(() => toast.error("No se pudieron cargar las opiniones"));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || f.text.trim().length < 10) return toast.error("Completá el nombre y una opinión de al menos 10 caracteres.");
    setBusy(true);
    try {
      const res = await axios.post(`${API}/testimonials`, f, await auth());
      setItems((all) => [res.data, ...all]);
      setF(EMPTY);
      toast.success("Opinión publicada en el sitio");
    } catch { toast.error("No se pudo guardar la opinión"); }
    setBusy(false);
  };

  const remove = async (t) => {
    if (!window.confirm(`¿Quitar la opinión de ${t.name}?`)) return;
    try {
      await axios.delete(`${API}/testimonials/${t.id}`, await auth());
      setItems((all) => all.filter((x) => x.id !== t.id));
      toast.success("Opinión quitada");
    } catch { toast.error("No se pudo quitar la opinión"); }
  };

  const field = "w-full bg-white border border-sand rounded-2xl px-4 py-3 text-sm outline-none focus:border-plum";
  return (
    <div data-testid="testimonial-manager">
      <p className="text-ink/75 max-w-2xl">Cargá acá las opiniones que les dejan sus clientes. La sección “Opiniones” aparece en el sitio cuando hay al menos una; la más reciente se muestra destacada.</p>
      <form data-testid="testimonial-form" onSubmit={submit} className="mt-8 bg-white border border-sand rounded-2xl p-6 grid md:grid-cols-12 gap-4 items-end">
        <label className="md:col-span-4"><span className="eyebrow text-taupe block mb-2">Nombre del cliente</span>
          <input data-testid="testimonial-name" value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={80} placeholder="Ej: Sofía y Martín" className={field} /></label>
        <label className="md:col-span-3"><span className="eyebrow text-taupe block mb-2">Evento</span>
          <select data-testid="testimonial-event" value={f.event} onChange={(e) => set("event", e.target.value)} className={field}>{EVENT_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="md:col-span-12 md:order-last"><span className="eyebrow text-taupe block mb-2">Opinión ({f.text.length}/600)</span>
          <textarea data-testid="testimonial-text" rows={3} value={f.text} onChange={(e) => set("text", e.target.value)} maxLength={600} placeholder="Lo que les escribió el cliente, con sus palabras" className={`${field} resize-none`} /></label>
        <button data-testid="testimonial-submit" disabled={busy} className="md:col-span-3 md:col-start-10 eyebrow bg-plum text-ivory px-5 py-3.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-60">Publicar</button>
      </form>
      {items.length === 0 && <p data-testid="testimonial-empty" className="text-ink/70 py-12">Todavía no cargaron opiniones.</p>}
      <ul className="mt-8 grid gap-4">
        {items.map((t) => (
          <li key={t.id} data-testid={`testimonial-item-${t.id}`} className="bg-white border border-sand rounded-2xl p-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-ink/85 italic">“{t.text}”</p>
              <p className="text-sm text-plum mt-3">{t.name} <span className="eyebrow !text-[0.6rem] text-taupe ml-2">{t.event}</span></p>
            </div>
            <button data-testid={`testimonial-delete-${t.id}`} onClick={() => remove(t)} aria-label={`Quitar opinión de ${t.name}`} className="p-2 text-taupe hover:text-plum"><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
    </div>
  );
};
