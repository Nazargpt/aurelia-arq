import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { TEXT_SLOTS, refreshTexts, useTexts } from "../site/texts";
import { instagramUser, validEmail } from "../site/Contact";

// Contact fields are checked (and Instagram is stored as @usuario) before saving.
const CONTACT = {
  instagram: { clean: (v) => (instagramUser(v) ? `@${instagramUser(v)}` : null), error: "Escribí el usuario de Instagram (por ejemplo @aurelia.eventos) o pegá el link del perfil." },
  email: { clean: (v) => (validEmail(v) ? v.trim() : null), error: "Ese email no parece válido." },
};

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Field = ({ s, saved, auth }) => {
  const current = saved ?? s.value;
  const [value, setValue] = useState(current);
  const [busy, setBusy] = useState(false);
  const [base, setBase] = useState(current);
  if (base !== current) { setBase(current); setValue(current); }
  const dirty = value.trim() !== current && value.trim().length > 0;

  const run = async (call, ok) => {
    setBusy(true);
    try { await call(); refreshTexts(); toast.success(ok); } catch (err) { toast.error(err?.response?.data?.detail?.toString?.() || "No se pudo guardar el texto"); }
    setBusy(false);
  };
  const save = async () => {
    const clean = s.kind ? CONTACT[s.kind].clean(value) : s.list ? value.split("\n").map((x) => x.trim()).filter(Boolean).join("\n") : value.trim();
    if (!clean) return toast.error(s.kind ? CONTACT[s.kind].error : "El texto no puede quedar vacío.");
    return run(async () => axios.put(`${API}/texts/${s.key}`, { value: clean }, await auth()), `${s.label}: actualizado en el sitio`);
  };
  const restore = async () => {
    if (!window.confirm(s.kind ? `¿Quitar ${s.label} del sitio?` : `¿Volver al texto original en "${s.label}"?`)) return;
    run(async () => axios.delete(`${API}/texts/${s.key}`, await auth()), "Texto original restaurado");
  };

  const field = "w-full bg-ivory border border-sand rounded-lg px-3 py-2.5 text-sm outline-none focus:border-plum";
  const Tag = s.long ? "textarea" : "input";
  return (
    <div data-testid={`text-slot-${s.key}`} className="py-4 grid md:grid-cols-12 gap-x-6 gap-y-2 items-start">
      <label htmlFor={`text-${s.key}`} className="md:col-span-3 text-sm text-plum pt-2">
        {s.label}
        {saved !== undefined && <span data-testid={`text-badge-${s.key}`} className="eyebrow !text-[0.58rem] bg-plum text-ivory px-2 py-0.5 rounded-full ml-2">Editado</span>}
      </label>
      <div className="md:col-span-6">
        <Tag id={`text-${s.key}`} data-testid={`text-input-${s.key}`} value={value} placeholder={s.placeholder} onChange={(e) => setValue(e.target.value)} maxLength={s.max ?? (s.long ? 400 : 120)} rows={s.list ? 5 : s.long ? 3 : undefined} className={`${field} ${s.long ? "resize-none" : ""}`} />
      </div>
      <div className="md:col-span-3 flex items-center gap-2">
        <button data-testid={`text-save-${s.key}`} onClick={save} disabled={!dirty || busy} className="eyebrow !text-[0.62rem] bg-plum text-ivory px-4 py-2.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-30">Guardar</button>
        {saved !== undefined && <button data-testid={`text-restore-${s.key}`} onClick={restore} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 px-3 py-2.5 text-taupe hover:text-plum"><RotateCcw size={12} /> {s.kind ? "Quitar" : "Original"}</button>}
      </div>
    </div>
  );
};

export const TextManager = ({ auth }) => {
  const texts = useTexts();
  return (
    <div data-testid="text-manager">
      <p className="text-ink/75 max-w-2xl">Cambiá los títulos y textos de cada sección del sitio. “Guardar” lo publica al instante y “Original” vuelve al texto que venía con el sitio.</p>
      {TEXT_SLOTS.map((g) => (
        <section key={g.section} className="mt-8 bg-white border border-sand rounded-2xl px-6 py-4">
          <h2 className="eyebrow text-taupe py-2">{g.section}</h2>
          <div className="divide-y divide-sand">
            {g.slots.map((s) => <Field key={s.key} s={s} saved={texts[s.key]} auth={auth} />)}
          </div>
        </section>
      ))}
    </div>
  );
};
