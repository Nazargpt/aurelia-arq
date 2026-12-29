import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { refreshStyleOrder, refreshStyles, useContent, useCustomStyles, usePalettes, useStyleOrder } from "../site/live";
import { useMedia } from "../site/media";
import { Slot } from "./MediaManager";
import { Order } from "./Order";
import { Originals, removeBtn } from "./Originals";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const NEW = { name: "", mood: "", furniture: [], items: [], palettes: [], para: [] };
const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";
const lines = (text) => [...new Set(text.split("\n").map((x) => x.trim()).filter(Boolean))];
const Label = ({ children }) => <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">{children}</span>;

const Chips = ({ id, group, options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => {
      const on = value.includes(o.id);
      return (
        <button type="button" key={o.id} data-testid={`style-${group}-${id}-${o.id}`} role="checkbox" aria-checked={on} onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${on ? "border-plum bg-plum/10 text-plum" : "border-sand text-ink/60 hover:border-plum/40"}`}>
          {o.swatch && <span className="w-5 h-5 rounded-full border border-sand -ml-1" style={{ background: o.swatch }} />}{o.name}
        </button>
      );
    })}
  </div>
);

const Editor = ({ s, auth, palettes, isNew = false }) => {
  const EVENTS = useContent().events;
  const [f, setF] = useState({ name: s.name, mood: s.mood, furniture: s.furniture.join("\n"), items: s.items.join("\n"), palettes: s.palettes, para: s.para });
  const [busy, setBusy] = useState(false);
  const id = isNew ? "nuevo" : s.id;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    const body = { name: f.name.trim(), mood: f.mood.trim(), furniture: lines(f.furniture), items: lines(f.items), palettes: f.palettes, para: f.para };
    if (body.name.length < 2) return toast.error("Poné un nombre para el estilo.");
    if (body.palettes.length === 0) return toast.error("Elegí al menos una paleta recomendada.");
    if (body.para.length === 0) return toast.error("Elegí al menos un tipo de evento.");
    setBusy(true);
    try {
      await axios.put(`${API}/styles/${isNew ? `x${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}` : s.id}`, body, await auth());
      refreshStyles();
      toast.success(isNew ? "Estilo creado. Ahora subí sus fotos acá abajo." : "Estilo actualizado en el sitio");
      if (isNew) setF({ name: "", mood: "", furniture: "", items: "", palettes: [], para: [] });
    } catch (err) { toast.error(typeof err?.response?.data?.detail === "string" ? err.response.data.detail : "No se pudo guardar el estilo"); }
    setBusy(false);
  };

  return (
    <form data-testid={`style-editor-${id}`} onSubmit={save} className="grid md:grid-cols-2 gap-x-6 gap-y-4">
      <label><Label>Nombre</Label><input data-testid={`style-name-${id}`} value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={120} placeholder="Ej: Nórdico cálido" className={field} /></label>
      <label><Label>Descripción corta</Label><input data-testid={`style-mood-${id}`} value={f.mood} onChange={(e) => set("mood", e.target.value)} maxLength={160} placeholder="Ej: Madera clara, lino y velas." className={field} /></label>
      <label><Label>Mobiliario incluido (uno por línea)</Label><textarea data-testid={`style-furniture-${id}`} rows={4} value={f.furniture} onChange={(e) => set("furniture", e.target.value)} maxLength={600} className={`${field} resize-none`} /></label>
      <label><Label>Detalles de ambientación (uno por línea)</Label><textarea data-testid={`style-items-${id}`} rows={4} value={f.items} onChange={(e) => set("items", e.target.value)} maxLength={400} className={`${field} resize-none`} /></label>
      <div className="md:col-span-2"><Label>Paletas recomendadas</Label><Chips id={id} group="palette" options={palettes} value={f.palettes} onChange={(v) => set("palettes", v)} /></div>
      <div className="md:col-span-2"><Label>Ideal para (aparece al filtrar por estos eventos)</Label><Chips id={id} group="event" options={EVENTS} value={f.para} onChange={(v) => set("para", v)} /></div>
      <div className="md:col-span-2">
        <button data-testid={`style-save-${id}`} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-5 py-3 rounded-full hover:bg-ocean transition-colors disabled:opacity-40">{isNew ? <><Plus size={12} /> Crear estilo</> : "Guardar cambios"}</button>
      </div>
    </form>
  );
};

const Item = ({ s, auth, palettes }) => {
  const visible = useMedia()[`estilo-${s.id}-0`]?.kind === "image";
  const remove = async () => {
    if (!window.confirm(`¿Quitar el estilo "${s.name}" del catálogo?`)) return;
    try { await axios.delete(`${API}/styles/${s.id}`, await auth()); refreshStyles(); toast.success("Estilo quitado del catálogo"); } catch { toast.error("No se pudo quitar el estilo"); }
  };
  return (
    <section data-testid={`style-item-${s.id}`} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl text-plum">{s.name}</h2>
        <div className="flex items-center gap-3">
          <span data-testid={`style-status-${s.id}`} className={`eyebrow !text-[0.58rem] px-3 py-1 rounded-full ${visible ? "bg-sage text-ivory" : "bg-gold/25 text-plum"}`}>{visible ? "Visible en el sitio" : "Falta la foto principal · todavía no se ve"}</span>
          <button data-testid={`style-remove-${s.id}`} onClick={remove} className={removeBtn}><Trash2 size={13} /> Borrar estilo</button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {["Foto principal", "Foto de detalle 1", "Foto de detalle 2"].map((label, i) => <Slot key={label} s={{ slot: `estilo-${s.id}-${i}`, label, imageOnly: true }} auth={auth} />)}
      </div>
      <Editor key={JSON.stringify(s)} s={s} auth={auth} palettes={palettes} />
    </section>
  );
};

export const StyleManager = ({ auth }) => {
  const styles = useCustomStyles();
  const palettes = usePalettes();
  const { styles: visible, allStyles } = useContent();
  const order = useStyleOrder();
  return (
    <div data-testid="style-manager">
      <p className="text-ink/75 max-w-2xl">Sumá estilos propios al catálogo de decoración. Primero creá el estilo y después subí sus fotos: aparece en el sitio cuando tiene la foto principal. Cada estilo tiene su botón para borrarlo. Los diez que vinieron con el sitio se editan desde “Textos”, “Imágenes del sitio” y “Paletas”.</p>
      <Order testid="style-order" title="Orden del catálogo" items={visible} saved={order} path="style-order" refresh={refreshStyleOrder} auth={auth} />
      <section className="mt-8 bg-white border border-sand rounded-2xl p-6">
        <h2 className="eyebrow text-taupe mb-5">Agregar estilo nuevo</h2>
        <Editor s={NEW} auth={auth} palettes={palettes} isNew />
      </section>
      {styles.length === 0 && <p data-testid="style-empty" className="text-ink/70 py-10">Todavía no agregaron estilos propios.</p>}
      {styles.map((s) => <Item key={s.id} s={s} auth={auth} palettes={palettes} />)}
      <Originals testid="style" title="Estilos del sitio" intro="Los que borren dejan de verse en el catálogo, en los filtros y en el formulario de presupuesto." items={allStyles.filter((s) => !s.custom)} textKey="estilos.ocultos" locked={visible.length <= 1} auth={auth} />
    </div>
  );
};
