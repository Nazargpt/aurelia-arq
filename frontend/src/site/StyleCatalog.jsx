import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EVENTS, STYLES } from "./content";
import { SectionHead, scrollToId } from "./motion";

const pickStyle = (id) => {
  window.dispatchEvent(new CustomEvent("pick-style", { detail: id }));
  scrollToId("presupuesto");
};

const StyleCard = ({ s, i }) => (
  <motion.article layout data-testid={`style-card-${s.id}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className={`group ${i % 2 === 1 ? "lg:mt-14" : ""}`}>
    <div className="relative aspect-[3/4] overflow-hidden bg-ink">
      <img src={s.img} alt={`Estilo ${s.name}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
      <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-ink/90 via-ink/50 to-transparent text-ivory lg:translate-y-4 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-[transform,opacity] duration-700">
        <ul className="text-sm space-y-1">{s.items.map((x) => <li key={x}>— {x}</li>)}</ul>
      </div>
    </div>
    <div className="flex items-start justify-between gap-4 mt-5">
      <div>
        <h3 className="font-display text-2xl text-plum tracking-[0.04em]">{s.name}</h3>
        <p className="text-sm text-ink/75 mt-1">{s.mood}</p>
      </div>
      <div className="flex shrink-0 pt-1.5">{s.swatches.map((c) => <span key={c} className="w-5 h-5 rounded-full border border-sand -ml-1.5 first:ml-0" style={{ background: c }} />)}</div>
    </div>
    <button data-testid={`style-pick-${s.id}`} onClick={() => pickStyle(s.id)} className="link-line eyebrow text-plum mt-4">Quiero este estilo</button>
  </motion.article>
);

export const StyleCatalog = () => {
  const [ev, setEv] = useState("todos");
  useEffect(() => {
    const h = (e) => setEv(e.detail);
    window.addEventListener("filter-styles", h);
    return () => window.removeEventListener("filter-styles", h);
  }, []);
  const items = ev === "todos" ? STYLES : STYLES.filter((s) => s.para.includes(ev));
  const chip = (on) => `eyebrow px-4 py-2.5 rounded-full border whitespace-nowrap transition-colors duration-500 ${on ? "bg-plum text-ivory border-plum" : "border-plum/25 text-ink/80 hover:border-plum"}`;

  return (
    <section id="catalogo" data-testid="catalog-section" className="max-w-[1440px] mx-auto px-5 sm:px-10 py-24 md:py-36">
      <div className="grid lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8"><SectionHead eyebrow="Catálogo de decoración · 08 estilos" title="Encontrá el estilo de tu evento" testid="catalog-title" /></div>
        <p className="lg:col-span-4 text-ink/75 leading-relaxed mb-12 md:mb-16">Filtrá por tipo de evento, elegí el estilo que te guste y lo sumamos a tu pedido. Todo se adapta al lugar y a tu paleta.</p>
      </div>
      <div className="flex gap-2 mb-12 overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap pb-2">
        <button data-testid="catalog-filter-todos" onClick={() => setEv("todos")} className={chip(ev === "todos")}>Todos</button>
        {EVENTS.map((e) => <button key={e.id} data-testid={`catalog-filter-${e.id}`} onClick={() => setEv(e.id)} className={chip(ev === e.id)}>{e.name}</button>)}
      </div>
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-14">
        <AnimatePresence mode="popLayout">
          {items.map((s, i) => <StyleCard key={s.id} s={s} i={i} />)}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
