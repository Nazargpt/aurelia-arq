import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { refreshPalettes, useContent, usePalettes } from "../site/live";
import { refreshTexts, useTexts } from "../site/texts";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const COUNTS = [2, 3, 4, 5, 6];
const FILL = ["#846E57", "#E6D9C6", "#3D1618", "#4B6365", "#55553D", "#C9AC90"];
const NEW = { name: "", colors: ["#846E57", "#E6D9C6", "#3D1618"], mood: "" };
const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";

const Editor = ({ p, auth, isNew = false }) => {
  const [f, setF] = useState({ name: p.name, colors: [...p.colors], mood: p.mood || "" });
  const [busy, setBusy] = useState(false);
  const id = isNew ? "nueva" : p.id;
  const dirty = isNew || f.name.trim() !== p.name || f.mood.trim() !== (p.mood || "") || f.colors.join().toLowerCase() !== p.colors.join().toLowerCase();
  // Choosing the amount keeps the colours already set and adds or drops the last ones.
  const setCount = (n) => setF((v) => ({ ...v, colors: [...v.colors, ...FILL.slice(v.colors.length)].slice(0, n) }));

  const run = async (call, ok) => {
    setBusy(true);
    try { await call(); refreshPalettes(); toast.success(ok); return true; } catch (err) { toast.error(typeof err?.response?.data?.detail === "string" ? err.response.data.detail : "No se pudo guardar la paleta"); return false; } finally { setBusy(false); }
  };
  const save = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return toast.error("Poné un nombre para la paleta.");
    const target = isNew ? `p${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}` : p.id;
    const body = { name: f.name.trim(), colors: f.colors, mood: f.mood.trim() };
    const ok = await run(async () => axios.put(`${API}/palettes/${target}`, body, await auth()), isNew ? "Paleta agregada al sitio" : "Paleta actualizada en el sitio");
    if (ok && isNew) setF(NEW);
  };
  const remove = async () => {
    if (!window.confirm(p.custom ? `¿Quitar la paleta "${p.name}" del sitio?` : `¿Volver a la paleta original en "${p.name}"?`)) return;
    run(async () => axios.delete(`${API}/palettes/${p.id}`, await auth()), p.custom ? "Paleta quitada" : "Paleta original restaurada");
  };

  return (
    <form data-testid={`palette-editor-${id}`} onSubmit={save} className="py-5 grid md:grid-cols-12 gap-x-6 gap-y-4 items-end">
      <div className="md:col-span-4">
        <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">Cantidad de colores</span>
        <div className="flex gap-1.5 mb-4" role="radiogroup" aria-label="Cantidad de colores">
          {COUNTS.map((n) => <button type="button" key={n} role="radio" aria-checked={f.colors.length === n} data-testid={`palette-count-${id}-${n}`} onClick={() => setCount(n)} className={`w-9 h-9 rounded-full border text-sm transition-colors ${f.colors.length === n ? "bg-plum text-ivory border-plum" : "border-sand text-ink/70 hover:border-plum"}`}>{n}</button>)}
        </div>
        <span className="eyebrow !text-[0.62rem] text-taupe block mb-2">Colores{p.edited && <span data-testid={`palette-badge-${id}`} className="bg-plum text-ivory px-2 py-0.5 rounded-full ml-2">Editada</span>}{p.custom && <span className="bg-ocean text-ivory px-2 py-0.5 rounded-full ml-2">Nueva</span>}</span>
        <div className="flex flex-wrap gap-3">
          {f.colors.map((c, i) => (
            <label key={i} className="text-center text-[0.7rem] text-taupe">
              <input data-testid={`palette-color-${id}-${i}`} type="color" value={c} onChange={(e) => setF((v) => ({ ...v, colors: v.colors.map((x, j) => (j === i ? e.target.value : x)) }))} aria-label={`Color ${i + 1} de ${f.name || "la paleta nueva"}`} className="block w-11 h-11 rounded-full border border-sand cursor-pointer bg-transparent p-0 overflow-hidden [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full" />
              {i ? `Color ${i + 1}` : "Base"}
            </label>
          ))}
        </div>
      </div>
      <label className="md:col-span-3"><span className="eyebrow !text-[0.62rem] text-taupe block mb-2">Nombre</span>
        <input data-testid={`palette-name-${id}`} value={f.name} onChange={(e) => setF((v) => ({ ...v, name: e.target.value }))} maxLength={120} placeholder="Ej: Lavanda & crema" className={field} /></label>
      <label className="md:col-span-3"><span className="eyebrow !text-[0.62rem] text-taupe block mb-2">Descripción corta</span>
        <input data-testid={`palette-mood-${id}`} value={f.mood} onChange={(e) => setF((v) => ({ ...v, mood: e.target.value }))} maxLength={120} placeholder="Ej: Suave y romántico" className={field} /></label>
      <div className="md:col-span-2 flex items-center gap-2">
        <button data-testid={`palette-save-${id}`} disabled={!dirty || busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-4 py-2.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-30">{isNew ? <><Plus size={12} /> Agregar</> : "Guardar"}</button>
        {p.edited && <button type="button" data-testid={`palette-restore-${id}`} onClick={remove} disabled={busy} aria-label={`Volver a la paleta original en ${p.name}`} title="Volver a la original" className="p-2.5 text-taupe hover:text-plum"><RotateCcw size={14} /></button>}
        {p.custom && <button type="button" data-testid={`palette-remove-${id}`} onClick={remove} disabled={busy} aria-label={`Quitar la paleta ${p.name}`} title="Quitar" className="p-2.5 text-taupe hover:text-plum"><Trash2 size={14} /></button>}
      </div>
    </form>
  );
};

// Which palettes the card of a style recommends.
const StylePalettes = ({ s, palettes, edited, auth }) => {
  const [ids, setIds] = useState(s.palettes);
  const [busy, setBusy] = useState(false);
  const dirty = [...ids].sort().join() !== [...s.palettes].sort().join();
  const toggle = (id) => setIds((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const run = async (call, ok) => {
    setBusy(true);
    try { await call(); refreshTexts(); toast.success(ok); } catch { toast.error("No se pudieron guardar las paletas del estilo"); }
    setBusy(false);
  };
  const save = async () => {
    const value = palettes.filter((p) => ids.includes(p.id)).map((p) => p.id).join(",");
    if (!value) return toast.error("Elegí al menos una paleta para el estilo.");
    run(async () => axios.put(`${API}/texts/estilo.${s.id}.paletas`, { value }, await auth()), `${s.name}: paletas recomendadas actualizadas`);
  };
  const restore = async () => {
    if (!window.confirm(`¿Volver a las paletas originales de "${s.name}"?`)) return;
    run(async () => axios.delete(`${API}/texts/estilo.${s.id}.paletas`, await auth()), "Paletas originales restauradas");
  };
  return (
    <div data-testid={`style-palettes-${s.id}`} className="py-5 grid md:grid-cols-12 gap-x-6 gap-y-3 items-center">
      <p className="md:col-span-3 text-sm text-plum">{s.name}{edited && <span data-testid={`style-palettes-badge-${s.id}`} className="eyebrow !text-[0.58rem] bg-plum text-ivory px-2 py-0.5 rounded-full ml-2">Editado</span>}</p>
      <div className="md:col-span-7 flex flex-wrap gap-2">
        {palettes.map((p) => {
          const on = ids.includes(p.id);
          return (
            <button type="button" key={p.id} data-testid={`style-palette-${s.id}-${p.id}`} role="checkbox" aria-checked={on} onClick={() => toggle(p.id)} className={`flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border text-sm transition-colors ${on ? "border-plum bg-plum/10 text-plum" : "border-sand text-ink/60 hover:border-plum/40"}`}>
              <span className="w-6 h-6 rounded-full border border-sand" style={{ background: p.swatch }} />{p.name}
            </button>
          );
        })}
      </div>
      <div className="md:col-span-2 flex items-center gap-2">
        <button type="button" data-testid={`style-palettes-save-${s.id}`} onClick={save} disabled={!dirty || busy} className="eyebrow !text-[0.62rem] bg-plum text-ivory px-4 py-2.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-30">Guardar</button>
        {edited && <button type="button" data-testid={`style-palettes-restore-${s.id}`} onClick={restore} disabled={busy} aria-label={`Volver a las paletas originales de ${s.name}`} title="Volver a las originales" className="p-2.5 text-taupe hover:text-plum"><RotateCcw size={14} /></button>}
      </div>
    </div>
  );
};

export const PaletteManager = ({ auth }) => {
  const palettes = usePalettes();
  const { styles } = useContent();
  const texts = useTexts();
  return (
    <div data-testid="palette-manager">
      <p className="text-ink/75 max-w-2xl">Estas son las paletas que el cliente puede elegir en el sitio y en el formulario. Primero elegí cuántos colores lleva (de 2 a 6) y después definí cada uno; el primero es el color base. Podés cambiar las existentes o sumar nuevas; los cambios se publican al guardar.</p>
      <section className="mt-8 bg-white border border-sand rounded-2xl px-6 py-4">
        <h2 className="eyebrow text-taupe py-2">Agregar paleta nueva</h2>
        <Editor p={NEW} auth={auth} isNew />
      </section>
      <section className="mt-8 bg-white border border-sand rounded-2xl px-6 py-4">
        <h2 className="eyebrow text-taupe py-2">Paletas del sitio · {palettes.length}</h2>
        <div className="divide-y divide-sand">
          {palettes.map((p) => <Editor key={`${p.id}-${p.name}-${p.colors.join("")}-${p.mood}`} p={p} auth={auth} />)}
        </div>
      </section>
      <section className="mt-8 bg-white border border-sand rounded-2xl px-6 py-4">
        <h2 className="eyebrow text-taupe py-2">Paletas recomendadas en la ficha de cada estilo</h2>
        <div className="divide-y divide-sand">
          {styles.filter((s) => !s.custom).map((s) => <StylePalettes key={`${s.id}-${s.palettes.join()}`} s={s} palettes={palettes} edited={texts[`estilo.${s.id}.paletas`] !== undefined} auth={auth} />)}
        </div>
      </section>
    </div>
  );
};
