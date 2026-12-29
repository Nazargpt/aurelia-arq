import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { refreshEvents, useContent, useCustomEvents } from "../site/live";
import { useMedia } from "../site/media";
import { Slot } from "./MediaManager";
import { Originals, removeBtn } from "./Originals";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const NEW = { name: "", text: "", ideas: [], styles: [] };
const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";
const lines = (text) => [...new Set(text.split("\n").map((x) => x.trim()).filter(Boolean))];
const Label = ({ children }) => <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">{children}</span>;

const Editor = ({ ev, auth, isNew = false }) => {
  const { styles } = useContent();
  const [f, setF] = useState({ name: ev.name, text: ev.text, ideas: ev.ideas.join("\n"), styles: ev.styles });
  const [busy, setBusy] = useState(false);
  const id = isNew ? "nuevo" : ev.id;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    const body = { name: f.name.trim(), text: f.text.trim(), ideas: lines(f.ideas), styles: f.styles };
    if (body.name.length < 2) return toast.error("Poné un nombre para el tipo de evento.");
    if (body.ideas.length > 6) return toast.error("Se pueden cargar hasta 6 ideas.");
    setBusy(true);
    try {
      await axios.put(`${API}/events/${isNew ? `x${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}` : ev.id}`, body, await auth());
      refreshEvents();
      toast.success(isNew ? "Tipo de evento creado. Ahora subí su foto acá abajo." : "Tipo de evento actualizado en el sitio");
      if (isNew) setF({ name: "", text: "", ideas: "", styles: [] });
    } catch (err) { toast.error(typeof err?.response?.data?.detail === "string" ? err.response.data.detail : "No se pudo guardar el tipo de evento"); }
    setBusy(false);
  };

  return (
    <form data-testid={`event-editor-${id}`} onSubmit={save} className="grid md:grid-cols-2 gap-x-6 gap-y-4">
      <label><Label>Nombre</Label><input data-testid={`event-name-${id}`} value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={120} placeholder="Ej: Aniversarios" className={field} /></label>
      <label className="md:row-span-2"><Label>Ideas (una por línea, hasta 6)</Label><textarea data-testid={`event-ideas-${id}`} rows={5} value={f.ideas} onChange={(e) => set("ideas", e.target.value)} maxLength={360} placeholder={"Ej: Mesa larga\nRincón de fotos\nBarra de tragos"} className={`${field} resize-none`} /></label>
      <label><Label>Descripción</Label><textarea data-testid={`event-text-${id}`} rows={2} value={f.text} onChange={(e) => set("text", e.target.value)} maxLength={400} placeholder="Una o dos frases sobre cómo imaginan este tipo de evento." className={`${field} resize-none`} /></label>
      <div className="md:col-span-2"><Label>Estilos sugeridos (son los que aparecen al tocar “Ver estilos”)</Label>
        <div className="flex flex-wrap gap-2">
          {styles.map((s) => {
            const on = f.styles.includes(s.id);
            return <button type="button" key={s.id} data-testid={`event-style-${id}-${s.id}`} role="checkbox" aria-checked={on} onClick={() => set("styles", on ? f.styles.filter((x) => x !== s.id) : [...f.styles, s.id])} className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${on ? "border-plum bg-plum/10 text-plum" : "border-sand text-ink/60 hover:border-plum/40"}`}>{s.name}</button>;
          })}
        </div>
      </div>
      <div className="md:col-span-2">
        <button data-testid={`event-save-${id}`} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-5 py-3 rounded-full hover:bg-ocean transition-colors disabled:opacity-40">{isNew ? <><Plus size={12} /> Crear tipo de evento</> : "Guardar cambios"}</button>
      </div>
    </form>
  );
};

const Item = ({ ev, auth }) => {
  const visible = useMedia()[`evento-${ev.id}`]?.kind === "image";
  const remove = async () => {
    if (!window.confirm(`¿Quitar el tipo de evento "${ev.name}" del sitio?`)) return;
    try { await axios.delete(`${API}/events/${ev.id}`, await auth()); refreshEvents(); toast.success("Tipo de evento quitado"); } catch { toast.error("No se pudo quitar el tipo de evento"); }
  };
  return (
    <section data-testid={`event-item-${ev.id}`} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl text-plum">{ev.name}</h2>
        <div className="flex items-center gap-3">
          <span data-testid={`event-status-${ev.id}`} className={`eyebrow !text-[0.58rem] px-3 py-1 rounded-full ${visible ? "bg-sage text-ivory" : "bg-gold/25 text-plum"}`}>{visible ? "Visible en el sitio" : "Falta la foto · todavía no se ve"}</span>
          <button data-testid={`event-remove-${ev.id}`} onClick={remove} className={removeBtn}><Trash2 size={13} /> Borrar tipo de evento</button>
        </div>
      </div>
      <div className="grid md:grid-cols-12 gap-6">
        <div className="md:col-span-3"><Slot s={{ slot: `evento-${ev.id}`, label: "Foto del evento", imageOnly: true }} auth={auth} /></div>
        <div className="md:col-span-9"><Editor key={JSON.stringify(ev)} ev={ev} auth={auth} /></div>
      </div>
    </section>
  );
};

export const EventManager = ({ auth }) => {
  const events = useCustomEvents();
  const { events: visible, allEvents } = useContent();
  return (
    <div data-testid="event-manager">
      <p className="text-ink/75 max-w-2xl">Sumá tipos de evento propios. Primero creá el tipo de evento y después subí su foto: aparece en el sitio, en los filtros del catálogo y en el formulario cuando tiene la foto. Los diez que vinieron con el sitio se editan desde “Textos” e “Imágenes del sitio”.</p>
      <section className="mt-8 bg-white border border-sand rounded-2xl p-6">
        <h2 className="eyebrow text-taupe mb-5">Agregar tipo de evento</h2>
        <Editor ev={NEW} auth={auth} isNew />
      </section>
      {events.length === 0 && <p data-testid="event-empty" className="text-ink/70 py-10">Todavía no agregaron tipos de evento propios.</p>}
      {events.map((ev) => <Item key={ev.id} ev={ev} auth={auth} />)}
      <Originals testid="event" title="Tipos de evento del sitio" intro="Los que borren dejan de verse en la sección Tipos de evento, en los filtros del catálogo y en el formulario de presupuesto." items={allEvents.filter((e) => !e.custom)} textKey="eventos.ocultos" locked={visible.length <= 1} auth={auth} />
    </div>
  );
};
