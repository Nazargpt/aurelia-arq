import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { refreshServices, useCustomServices } from "../site/live";
import { useMedia } from "../site/media";
import { Slot } from "./MediaManager";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";
const Label = ({ children }) => <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">{children}</span>;

const Editor = ({ s, auth, isNew = false }) => {
  const [f, setF] = useState({ title: s.title, text: s.text });
  const [busy, setBusy] = useState(false);
  const id = isNew ? "nuevo" : s.id;

  const save = async (e) => {
    e.preventDefault();
    const body = { title: f.title.trim(), text: f.text.trim() };
    if (body.title.length < 2) return toast.error("Poné un nombre para el servicio.");
    setBusy(true);
    try {
      await axios.put(`${API}/services/${isNew ? `x${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}` : s.id}`, body, await auth());
      refreshServices();
      toast.success(isNew ? "Servicio creado. Si querés, subí su foto acá abajo." : "Servicio actualizado en el sitio");
      if (isNew) setF({ title: "", text: "" });
    } catch (err) { toast.error(typeof err?.response?.data?.detail === "string" ? err.response.data.detail : "No se pudo guardar el servicio"); }
    setBusy(false);
  };

  return (
    <form data-testid={`service-editor-${id}`} onSubmit={save} className="grid gap-4">
      <label><Label>Nombre</Label><input data-testid={`service-title-${id}`} value={f.title} onChange={(e) => setF((p) => ({ ...p, title: e.target.value }))} maxLength={40} placeholder="Ej: Candy bar & souvenirs" className={field} /></label>
      <label><Label>Descripción ({f.text.length}/300)</Label><textarea data-testid={`service-text-${id}`} rows={3} value={f.text} onChange={(e) => setF((p) => ({ ...p, text: e.target.value }))} maxLength={300} placeholder="Una o dos frases sobre qué incluye." className={`${field} resize-none`} /></label>
      <div>
        <button data-testid={`service-save-${id}`} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-5 py-3 rounded-full hover:bg-ocean transition-colors disabled:opacity-40">{isNew ? <><Plus size={12} /> Crear servicio</> : "Guardar cambios"}</button>
      </div>
    </form>
  );
};

const Item = ({ s, auth }) => {
  const photo = useMedia()[`servicio-${s.id}`]?.kind === "image";
  const remove = async () => {
    if (!window.confirm(`¿Quitar el servicio "${s.title}" del sitio?`)) return;
    try { await axios.delete(`${API}/services/${s.id}`, await auth()); refreshServices(); toast.success("Servicio quitado"); } catch { toast.error("No se pudo quitar el servicio"); }
  };
  return (
    <section data-testid={`service-item-${s.id}`} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl text-plum">{s.title}</h2>
        <div className="flex items-center gap-3">
          <span data-testid={`service-status-${s.id}`} className="eyebrow !text-[0.58rem] px-3 py-1 rounded-full bg-sage text-ivory">{photo ? "Visible en el sitio · con foto" : "Visible en el sitio · sin foto"}</span>
          <button data-testid={`service-remove-${s.id}`} onClick={remove} aria-label={`Quitar el servicio ${s.title}`} title="Quitar" className="p-2 text-taupe hover:text-plum"><Trash2 size={16} /></button>
        </div>
      </div>
      <div className="grid md:grid-cols-12 gap-6">
        <div className="md:col-span-3"><Slot s={{ slot: `servicio-${s.id}`, label: "Foto del servicio (opcional)", imageOnly: true }} auth={auth} /></div>
        <div className="md:col-span-9"><Editor key={JSON.stringify(s)} s={s} auth={auth} /></div>
      </div>
    </section>
  );
};

export const ServiceManager = ({ auth }) => {
  const services = useCustomServices();
  return (
    <div data-testid="service-manager">
      <p className="text-ink/75 max-w-2xl">Sumá servicios propios. Apenas lo crean aparece en la sección Servicios y en el formulario de presupuesto; la foto es opcional y se ve de fondo en la tarjeta. Los nueve que vinieron con el sitio se editan desde “Textos” e “Imágenes del sitio”.</p>
      <section className="mt-8 bg-white border border-sand rounded-2xl p-6">
        <h2 className="eyebrow text-taupe mb-5">Agregar servicio</h2>
        <Editor s={{ title: "", text: "" }} auth={auth} isNew />
      </section>
      {services.length === 0 && <p data-testid="service-empty" className="text-ink/70 py-10">Todavía no agregaron servicios propios.</p>}
      {services.map((s) => <Item key={s.id} s={s} auth={auth} />)}
    </div>
  );
};
