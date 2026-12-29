import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useContent } from "./live";
import { Media } from "./media";
import { T } from "./texts";
import { SectionHead, scrollToId } from "./motion";
import { HeartButton } from "./favorites";
import { StyleDetail } from "./StyleDetail";

const pickStyle = (id) => {
  window.dispatchEvent(new CustomEvent("pick-style", { detail: id }));
  scrollToId("presupuesto");
};

const StyleCard = ({ s, i, onOpen }) => (
  <motion.article layout data-testid={`style-card-${s.id}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className={`group ${i % 2 === 1 ? "lg:mt-14" : ""}`}>
    <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-ink">
      <button data-testid={`style-open-${s.id}`} onClick={onOpen} aria-label={`Ver ficha de ${s.name}`} className="absolute inset-0 z-10" />
      <HeartButton item={{ key: `estilo-${s.id}`, type: "Estilo", name: s.name, img: s.img }} className="absolute top-3 right-3 z-20" />
      <Media slot={`estilo-${s.id}-0`} src={s.img} alt={`Estilo ${s.name}`} className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white lg:translate-y-4 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-[transform,opacity] duration-300">
        <ul className="text-sm space-y-1">{s.items.map((x) => <li key={x}>— {x}</li>)}</ul>
      </div>
    </div>
    <div className="flex items-start justify-between gap-4 mt-5">
      <div>
        <h3 className="font-display text-2xl text-plum">{s.name}</h3>
        <p className="text-sm text-ink/75 mt-1">{s.mood}</p>
      </div>
      <div className="flex shrink-0 pt-1.5">{s.swatches.map((c, n) => <span key={`${c}-${n}`} className="w-5 h-5 rounded-full border border-sand -ml-1.5 first:ml-0" style={{ background: c }} />)}</div>
    </div>
    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4">
      <button data-testid={`style-detail-open-${s.id}`} onClick={onOpen} className="link-line eyebrow text-plum"><T k="catalogo.verficha" /></button>
      <button data-testid={`style-pick-${s.id}`} onClick={() => pickStyle(s.id)} className="link-line eyebrow text-taupe hover:text-plum transition-colors"><T k="catalogo.elegir" /></button>
    </div>
  </motion.article>
);

export const StyleCatalog = () => {
  const { events: EVENTS, styles: STYLES } = useContent();
  const [ev, setEv] = useState("todos");
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const h = (e) => setEv(e.detail);
    window.addEventListener("filter-styles", h);
    return () => window.removeEventListener("filter-styles", h);
  }, []);
  const items = ev === "todos" ? STYLES : STYLES.filter((s) => s.para.includes(ev));
  const chip = (on) => `eyebrow px-4 py-2.5 rounded-full border whitespace-nowrap transition-colors duration-300 ${on ? "bg-plum text-ivory border-plum" : "border-plum/25 text-ink/80 hover:border-plum"}`;

  return (
    <section id="catalogo" data-testid="catalog-section" className="pal-catalog bg-ivory text-ink"><div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-24 md:py-36">
      <div className="grid lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8"><SectionHead eyebrow={<T k="catalogo.rotulo" />} title={<T k="catalogo.titulo" />} testid="catalog-title" /></div>
        <p className="lg:col-span-4 text-ink/75 leading-relaxed mb-12 md:mb-16"><T k="catalogo.texto" /></p>
      </div>
      <div className="flex gap-2 mb-12 overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap pb-2">
        <button data-testid="catalog-filter-todos" onClick={() => setEv("todos")} className={chip(ev === "todos")}><T k="catalogo.todos" /></button>
        {EVENTS.map((e) => <button key={e.id} data-testid={`catalog-filter-${e.id}`} onClick={() => setEv(e.id)} className={chip(ev === e.id)}>{e.name}</button>)}
      </div>
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-14">
        <AnimatePresence mode="popLayout">
          {items.map((s, i) => <StyleCard key={s.id} s={s} i={i} onOpen={() => setOpen(s)} />)}
        </AnimatePresence>
      </motion.div>
      {open && <StyleDetail key={open.id} style={STYLES.find((s) => s.id === open.id)} onClose={() => setOpen(null)} onPick={() => { setOpen(null); pickStyle(open.id); }} />}
    </div></section>
  );
};
