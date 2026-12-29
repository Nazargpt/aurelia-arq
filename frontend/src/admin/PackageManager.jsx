import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { refreshPackages, useContent, useCustomPackages } from "../site/live";
import { removeBtn } from "./Originals";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";
const Label = ({ children }) => <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">{children}</span>;

const Editor = ({ p, services, auth, isNew = false }) => {
  const [f, setF] = useState({ name: p.name, text: p.text, services: p.services });
  const [busy, setBusy] = useState(false);
  const id = isNew ? "nuevo" : p.id;
  const toggle = (sid) => setF((v) => ({ ...v, services: v.services.includes(sid) ? v.services.filter((x) => x !== sid) : [...v.services, sid] }));

  const save = async (e) => {
    e.preventDefault();
    // Services no longer offered are dropped from the package when it is saved.
    const body = { name: f.name.trim(), text: f.text.trim(), services: f.services.filter((sid) => services.some((s) => s.id === sid)) };
    if (body.name.length < 2) return toast.error("Poné un nombre para el paquete.");
    if (body.services.length < 2) return toast.error("Elegí al menos dos servicios.");
    setBusy(true);
    try {
      await axios.put(`${API}/packages/${isNew ? `x${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}` : p.id}`, body, await auth());
      refreshPackages();
      toast.success(isNew ? "Paquete publicado en el sitio" : "Paquete actualizado en el sitio");
      if (isNew) setF({ name: "", text: "", services: [] });
    } catch (err) { toast.error(typeof err?.response?.data?.detail === "string" ? err.response.data.detail : "No se pudo guardar el paquete"); }
    setBusy(false);
  };

  return (
    <form data-testid={`package-editor-${id}`} onSubmit={save} className="grid gap-4">
      <label><Label>Nombre</Label><input data-testid={`package-name-${id}`} value={f.name} onChange={(e) => setF((v) => ({ ...v, name: e.target.value }))} maxLength={120} placeholder="Ej: Boda completa" className={field} /></label>
      <label><Label>Descripción ({f.text.length}/300)</Label><textarea data-testid={`package-text-${id}`} rows={2} value={f.text} onChange={(e) => setF((v) => ({ ...v, text: e.target.value }))} maxLength={300} placeholder="Para quién es y qué resuelve." className={`${field} resize-none`} /></label>
      <div><Label>Servicios que incluye (al menos dos)</Label>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => {
            const on = f.services.includes(s.id);
            return <button type="button" key={s.id} data-testid={`package-service-${id}-${s.id}`} role="checkbox" aria-checked={on} onClick={() => toggle(s.id)} className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${on ? "border-plum bg-plum/10 text-plum" : "border-sand text-ink/60 hover:border-plum/40"}`}>{s.title}</button>;
          })}
        </div>
      </div>
      <div>
        <button data-testid={`package-save-${id}`} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-5 py-3 rounded-full hover:bg-ocean transition-colors disabled:opacity-40">{isNew ? <><Plus size={12} /> Crear paquete</> : "Guardar cambios"}</button>
      </div>
    </form>
  );
};

const Item = ({ p, services, shown, auth }) => {
  const remove = async () => {
    if (!window.confirm(`¿Borrar el paquete "${p.name}" del sitio?`)) return;
    try { await axios.delete(`${API}/packages/${p.id}`, await auth()); refreshPackages(); toast.success("Paquete borrado"); } catch { toast.error("No se pudo borrar el paquete"); }
  };
  return (
    <section data-testid={`package-item-${p.id}`} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl text-plum">{p.name}</h2>
        <div className="flex items-center gap-3">
          <span data-testid={`package-status-${p.id}`} className={`eyebrow !text-[0.58rem] px-3 py-1 rounded-full ${shown ? "bg-sage text-ivory" : "bg-gold/25 text-plum"}`}>{shown ? "Visible en el sitio" : "No se ve: le quedan menos de dos servicios disponibles"}</span>
          <button data-testid={`package-remove-${p.id}`} onClick={remove} className={removeBtn}><Trash2 size={13} /> Borrar paquete</button>
        </div>
      </div>
      <Editor key={JSON.stringify(p)} p={p} services={services} auth={auth} />
    </section>
  );
};

export const PackageManager = ({ auth }) => {
  const saved = useCustomPackages();
  const { services, packages } = useContent();
  return (
    <div data-testid="package-manager">
      <p className="text-ink/75 max-w-2xl">Armá paquetes que agrupen varios servicios. Aparecen en el sitio debajo de los servicios, con un botón “Pedir este paquete” que lleva al formulario con esos servicios ya marcados; el nombre del paquete llega en el mensaje de WhatsApp y en el pedido.</p>
      <section className="mt-8 bg-white border border-sand rounded-2xl p-6">
        <h2 className="eyebrow text-taupe mb-5">Armar paquete nuevo</h2>
        <Editor p={{ name: "", text: "", services: [] }} services={services} auth={auth} isNew />
      </section>
      {saved.length === 0 && <p data-testid="package-empty" className="text-ink/70 py-10">Todavía no armaron paquetes.</p>}
      {saved.map((p) => <Item key={p.id} p={p} services={services} shown={packages.some((x) => x.id === p.id)} auth={auth} />)}
    </div>
  );
};
