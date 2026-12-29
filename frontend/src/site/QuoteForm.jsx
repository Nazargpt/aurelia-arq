import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { useContent, useOwners, usePalettes } from "./live";
import { Media, useMedia } from "./media";
import { T, toLines, useT } from "./texts";
import { SectionHead } from "./motion";
import { QuoteSuccess } from "./QuoteSuccess";
import { useMoodboard } from "./favorites";
import { ContactLinks, useContact } from "./Contact";

// Instagram and email under the WhatsApp numbers, once the owners load them.
const DirectContact = () => {
  const { instagram, email } = useContact();
  if (!instagram && !email) return null;
  return <ContactLinks prefix="direct" className="mt-8" linkClassName="text-ink/85 hover:text-plum transition-colors" />;
};

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EMPTY = { name: "", phone: "", email: "", event_type: "", event_date: "", event_time: "", event_end: "", guests: "", zone: "", services: [], palette: "", style: "", package: "", message: "", responsable: "guada" };
const field = "w-full bg-transparent border-0 border-b border-plum/25 focus:border-plum focus:ring-0 outline-none py-3 text-base placeholder:text-taupe transition-colors";

const buildWhatsApp = (q, { PALETTES, STYLES, SERVICES, owners, t }) => {
  const o = owners[q.responsable];
  const pal = PALETTES.find((p) => p.id === q.palette)?.name;
  const sty = STYLES.find((x) => x.id === q.style)?.name;
  const svc = q.services.map((id) => SERVICES.find((s) => s.id === id)?.title).filter(Boolean).join(", ");
  const lines = [
    `¡Hola ${o.short}! Soy ${q.name}. ${t("form.whatsapp")}`.trim(),
    `• Evento: ${q.event_type}`,
    q.event_date && `• Fecha: ${q.event_date}`,
    q.event_time && `• Horario: ${q.event_time}${q.event_end ? ` a ${q.event_end}` : ""}`,
    q.guests && `• Invitados: ${q.guests}`,
    `• Zona: ${q.zone}`,
    q.package && `• Paquete: ${q.package}`,
    svc && `• Servicios: ${svc}`,
    sty && `• Estilo: ${sty}`,
    pal && `• Paleta: ${pal}`,
    q.message && `• Ideas: ${q.message}`,
    q.moodboard?.length > 0 && `• Moodboard: ${q.moodboard.length} ${q.moodboard.length === 1 ? "idea guardada" : "ideas guardadas"} (las ven en el panel)`,
    q.id && `Ref: #${q.id}`,
  ].filter(Boolean);
  return `https://wa.me/${o.phone}?text=${encodeURIComponent(lines.join("\n"))}`;
};

const slotText = (s) => (s.start ? `de ${s.start}${s.end ? ` a ${s.end}` : ""} hs` : "horario a confirmar");

const Chip = ({ on, onClick, children, testid }) => (
  <button type="button" data-testid={testid} onClick={onClick} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm transition-colors duration-300 ${on ? "bg-plum text-ivory border-plum" : "border-plum/25 text-ink/80 hover:border-plum"}`}>
    {on && <Check size={14} />}{children}
  </button>
);

const Label = ({ children }) => <span className="eyebrow text-taupe block mb-2">{children}</span>;

export const QuoteForm = () => {
  const [f, setF] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const mood = useMoodboard();
  const { events, services: SERVICES, styles: STYLES } = useContent();
  const PALETTES = usePalettes();
  const owners = useOwners();
  const t = useT();
  const picture = useMedia().presupuesto;
  const ZONES = [t("cobertura.zona1.titulo"), t("cobertura.zona2.titulo")];
  const EVENT_TYPES = [...new Set([...events.map((e) => e.name), ...toLines(t("form.tipo.extra"))])];
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  // Changing the services by hand leaves the chosen package.
  const toggle = (id) => setF((p) => ({ ...p, package: "", services: p.services.includes(id) ? p.services.filter((x) => x !== id) : [...p.services, id] }));

  useEffect(() => {
    const keys = { "pick-palette": "palette", "pick-event": "event_type", "pick-style": "style" };
    const h = (e) => set(keys[e.type], e.detail);
    const addService = (e) => setF((p) => (p.services.includes(e.detail) ? p : { ...p, services: [...p.services, e.detail] }));
    Object.keys(keys).forEach((k) => window.addEventListener(k, h));
    const setPackage = (e) => setF((p) => ({ ...p, package: e.detail.name, services: e.detail.services }));
    window.addEventListener("pick-service", addService);
    window.addEventListener("pick-package", setPackage);
    return () => { Object.keys(keys).forEach((k) => window.removeEventListener(k, h)); window.removeEventListener("pick-service", addService); window.removeEventListener("pick-package", setPackage); };
  }, []);

  const [taken, setTaken] = useState([]);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    setTaken([]);
    setBlocked(false);
    if (!f.event_date) return undefined;
    let alive = true;
    axios.get(`${API}/availability`, { params: { date: f.event_date } })
      .then((res) => { if (alive) { setTaken(Array.isArray(res.data?.slots) ? res.data.slots : []); setBlocked(res.data?.blocked === true); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [f.event_date]);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name || !f.phone || !f.event_type || !f.zone) return toast.error("Completá nombre, teléfono, tipo de evento y zona.");
    setSending(true);
    const payload = { ...f, guests: f.guests ? Number(f.guests) : null, moodboard: mood.map((x) => x.key) };
    let saved = null;
    try {
      saved = (await axios.post(`${API}/quotes`, payload)).data;
    } catch {
      toast.message("Te abrimos WhatsApp igual para que no pierdas tu pedido.");
    }
    const url = buildWhatsApp({ ...payload, id: saved?.id }, { PALETTES, STYLES, SERVICES, owners, t });
    window.open(url, "_blank", "noopener");
    setDone({ url, id: saved?.id, owner: owners[f.responsable].short });
    setSending(false);
    setF(EMPTY);
  };

  return (
    <section id="presupuesto" data-testid="quote-section" className="pal-quote bg-ivory text-ink"><div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-24 md:py-36">
      <div className="grid lg:grid-cols-12 gap-14">
        <div className="lg:col-span-4">
          <SectionHead eyebrow={<T k="presupuesto.rotulo" />} title={<T k="presupuesto.titulo" />} testid="quote-title" />
          <p className="text-ink/75 leading-relaxed"><T k="presupuesto.texto" /></p>
          <div className="mt-10 space-y-4">
            {Object.values(owners).map((o) => (
              <a key={o.key} data-testid={`direct-wa-${o.key}`} href={`https://wa.me/${o.phone}`} target="_blank" rel="noreferrer" className="flex justify-between border-b border-sand pb-3 group">
                <span className="font-display text-xl text-plum">{o.name}</span>
                <span className="font-mono-x text-sm text-taupe group-hover:text-plum transition-colors">{o.display}</span>
              </a>
            ))}
          </div>
          <DirectContact />
          {picture && <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-2xl bg-sand"><Media slot="presupuesto" testid="quote-picture" alt="" className="w-full h-full object-cover" /></div>}
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          {done ? <QuoteSuccess done={done} onReset={() => setDone(null)} /> : (
            <form data-testid="quote-form" onSubmit={submit} className="space-y-10">
              <div className="grid sm:grid-cols-2 gap-8">
                <label><Label>{t("form.nombre")}</Label><input data-testid="quote-name" className={field} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder={t("form.nombre.ayuda")} /></label>
                <label><Label>{t("form.telefono")}</Label><input data-testid="quote-phone" className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder={t("form.telefono.ayuda")} inputMode="tel" /></label>
                <label><Label>{t("form.email")}</Label><input data-testid="quote-email" type="email" className={field} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder={t("form.email.ayuda")} /></label>
                <label><Label>{t("form.fecha")}</Label><input data-testid="quote-date" type="date" className={field} value={f.event_date} onChange={(e) => set("event_date", e.target.value)} /></label>
                <div><Label>{t("form.horario")}</Label><div className="flex items-center gap-3">
                  <input data-testid="quote-time" type="time" aria-label="Hora de inicio" className={field} value={f.event_time} onChange={(e) => set("event_time", e.target.value)} />
                  <span className="text-taupe text-sm">a</span>
                  <input data-testid="quote-time-end" type="time" aria-label="Hora de fin" className={field} value={f.event_end} onChange={(e) => set("event_end", e.target.value)} />
                </div></div>
                {blocked && (
                  <div data-testid="quote-date-blocked" role="status" className="sm:col-span-2 rounded-2xl border border-plum/40 bg-plum/5 px-5 py-4 text-sm text-ink/85 leading-relaxed">
                    <span className="eyebrow !text-[0.62rem] text-plum block mb-1">{t("form.bloqueada.titulo")}</span>
                    {t("form.bloqueada.texto")}
                  </div>
                )}
                {taken.length > 0 && (
                  <div data-testid="quote-date-taken" role="status" className="sm:col-span-2 rounded-2xl border border-gold/60 bg-champagne/25 px-5 py-4 text-sm text-ink/85 leading-relaxed">
                    <span className="eyebrow !text-[0.62rem] text-plum block mb-1">{t("form.senada.titulo")}</span>
                    Ese día ya tenemos {taken.length === 1 ? "un evento" : `${taken.length} eventos`}: {taken.map(slotText).join(" · ")}. {t("form.senada.texto")}
                  </div>
                )}
                <label><Label>{t("form.invitados")}</Label><input data-testid="quote-guests" type="number" min="1" className={field} value={f.guests} onChange={(e) => set("guests", e.target.value)} placeholder="120" /></label>
                <div><Label>{t("form.zona")}</Label><div className="flex flex-wrap gap-2 pt-1">{ZONES.map((z, i) => <Chip key={z} testid={`quote-zone-${i === 0 ? "caba" : "pba"}`} on={f.zone === z} onClick={() => set("zone", z)}>{z}</Chip>)}</div></div>
              </div>
              <div><Label>{t("form.tipo")}</Label><div className="flex flex-wrap gap-2">{EVENT_TYPES.map((t, i) => <Chip key={t} testid={`quote-type-${i}`} on={f.event_type === t} onClick={() => set("event_type", t)}>{t}</Chip>)}</div></div>
              <div><Label>{t("form.servicios")}</Label><div className="flex flex-wrap gap-2">{SERVICES.map((s) => <Chip key={s.id} testid={`quote-service-${s.id}`} on={f.services.includes(s.id)} onClick={() => toggle(s.id)}>{s.title}</Chip>)}</div>{f.package && <p data-testid="quote-package-note" className="text-sm text-ink/75 mt-3">Paquete elegido: <span className="text-plum">{f.package}</span>. Si cambiás los servicios, el pedido sale sin paquete.</p>}</div>
              <div><Label>{t("form.estilo")}</Label><div className="flex flex-wrap gap-2">{STYLES.map((x) => <Chip key={x.id} testid={`quote-style-${x.id}`} on={f.style === x.id} onClick={() => set("style", f.style === x.id ? "" : x.id)}>{x.name}</Chip>)}</div></div>
              <div><Label>{t("form.paleta")}</Label><div className="flex flex-wrap gap-3">{PALETTES.map((p) => (
                <button type="button" key={p.id} data-testid={`quote-palette-${p.id}`} onClick={() => set("palette", f.palette === p.id ? "" : p.id)} className={`flex items-center gap-2 pr-4 rounded-full border transition-colors ${f.palette === p.id ? "border-plum" : "border-transparent"}`}>
                  <span className="w-9 h-9 rounded-full border border-sand" style={{ background: p.swatch }} /><span className="text-sm">{p.name}</span>
                </button>))}</div></div>
              <label className="block"><Label>{t("form.ideas")}</Label><textarea data-testid="quote-message" rows={3} className={`${field} resize-none`} value={f.message} onChange={(e) => set("message", e.target.value)} placeholder={t("form.ideas.ayuda")} /></label>
              <div><Label>{t("form.responsable")}</Label><div className="flex flex-wrap gap-2">{Object.values(owners).map((o) => <Chip key={o.key} testid={`quote-owner-${o.key}`} on={f.responsable === o.key} onClick={() => set("responsable", o.key)}>{o.name}</Chip>)}</div></div>
              {mood.length > 0 && <p data-testid="quote-moodboard-note" className="text-sm text-ink/75">Tu moodboard ({mood.length} {mood.length === 1 ? "idea" : "ideas"}) se adjunta al pedido para que {owners.guada.short} y {owners.juli.short} lo vean.</p>}
              <button data-testid="quote-submit-btn" disabled={sending} className="w-full sm:w-auto inline-flex justify-center items-center gap-3 bg-ocean text-white eyebrow px-10 py-5 rounded-full hover:bg-plum hover:-translate-y-0.5 transition-colors duration-300 disabled:opacity-60">
                {sending && <Loader2 size={16} className="animate-spin" />} {t("form.boton")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div></section>
  );
};
