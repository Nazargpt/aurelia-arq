import { useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "./live";
import { Media } from "./media";
import { T } from "./texts";
import { SectionHead, scrollToId } from "./motion";
import { ServiceDetail } from "./ServiceDetail";
import { Packages } from "./Packages";

const pickService = (id) => {
  window.dispatchEvent(new CustomEvent("pick-service", { detail: id }));
  scrollToId("presupuesto");
};

const TONES = {
  plum: "bg-plum text-ivory",
  ocean: "bg-ocean text-ivory",
  sage: "bg-sage text-ivory",
  default: "bg-cream text-ink",
};

const SPAN = { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4", 6: "md:col-span-6" };
const ROWS = [[4, 2], [2, 2, 2], [2, 4], [3, 3]];
// Column spans (of 6) for `n` cards so that every row is full, whatever the amount or the order.
const spansFor = (n) => {
  const out = [];
  for (let r = 0; out.length < n; r += 1) {
    const left = n - out.length;
    const row = ROWS[r % ROWS.length];
    out.push(...(left >= row.length ? row : left === 1 ? [6] : [3, 3]));
  }
  return out;
};

const Card = ({ s, i, span, onOpen }) => {
  return (
    <motion.article
      data-testid={`service-${s.id}`}
      role="button"
      tabIndex={0}
      aria-label={`Ver la ficha de ${s.title}`}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`group cursor-pointer relative overflow-hidden min-h-[260px] p-7 md:p-8 flex flex-col justify-between rounded-2xl hover:-translate-y-1 transition-transform duration-300 ${SPAN[span]} ${s.img ? "bg-black text-white" : TONES[s.tone || "default"]}`}
    >
      {s.img && (
        <>
          <Media slot={`servicio-${s.id}`} src={s.img} alt={s.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        </>
      )}
      <span className={`relative eyebrow ${s.img ? "text-white/80" : s.tone ? "opacity-70" : "text-taupe"}`}>{s.n}</span>
      <div className="relative">
        <h3 className="font-display text-2xl md:text-3xl mb-3">{s.title}</h3>
        <p className={`text-sm leading-relaxed max-w-md ${s.img ? "text-white/85" : s.tone ? "opacity-85" : "text-ink/75"}`}>{s.text}</p>
      </div>
      <span className="absolute top-7 right-7 w-8 h-8 rounded-full border border-current/40 opacity-60 flex items-center justify-center transition-transform duration-300 group-hover:rotate-90">+</span>
    </motion.article>
  );
};

export const Services = () => {
  const { services } = useContent();
  const [open, setOpen] = useState(null);
  const shown = services.find((s) => s.id === open);
  const spans = spansFor(services.length);
  return (
  <section id="servicios" data-testid="services-section" className="pal-services bg-ivory text-ink"><div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-24 md:py-36">
    <div className="grid lg:grid-cols-12 gap-8 items-end">
      <div className="lg:col-span-8"><SectionHead eyebrow={<T k="servicios.rotulo" />} title={<T k="servicios.titulo" />} testid="services-title" /></div>
      <p className="lg:col-span-4 text-ink/75 leading-relaxed mb-12 md:mb-16"><T k="servicios.texto" /></p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-6 md:auto-rows-[280px] gap-3">
      {services.map((s, i) => <Card key={s.id} s={s} i={i} span={spans[i]} onOpen={() => setOpen(s.id)} />)}
    </div>
    <Packages />
    {shown && <ServiceDetail key={shown.id} service={shown} onClose={() => setOpen(null)} onPick={() => { setOpen(null); pickService(shown.id); }} />}
  </div></section>
  );
};
