import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { EVENTS, STYLES } from "./content";
import { SectionHead, scrollToId } from "./motion";
import { HeartButton } from "./moodboard";

const pickEvent = (name) => {
  window.dispatchEvent(new CustomEvent("pick-event", { detail: name }));
  scrollToId("presupuesto");
};

export const seeStyles = (eventId) => {
  window.dispatchEvent(new CustomEvent("filter-styles", { detail: eventId }));
  scrollToId("catalogo");
};

const stylesFor = (id) => STYLES.filter((s) => s.para.includes(id)).map((s) => s.name).join(" · ");

const Actions = ({ ev, prefix }) => (
  <div className="flex flex-wrap gap-3 mt-6">
    <button data-testid={`${prefix}-quote-${ev.id}`} onClick={() => pickEvent(ev.name)} className="eyebrow inline-flex items-center gap-2 bg-champagne text-plum px-6 py-3.5 rounded-full hover:bg-ivory transition-colors duration-500">Pedir presupuesto <ArrowUpRight size={14} /></button>
    <button data-testid={`${prefix}-styles-${ev.id}`} onClick={() => seeStyles(ev.id)} className="eyebrow px-6 py-3.5 rounded-full border border-ivory/40 text-ivory hover:border-ivory transition-colors duration-500">Ver estilos</button>
  </div>
);

const Detail = ({ ev }) => (
  <>
    <p className="text-ivory/85 leading-relaxed">{ev.text}</p>
    <div className="flex flex-wrap gap-2 mt-5">
      {ev.ideas.map((x) => <span key={x} className="text-xs px-3 py-1.5 rounded-full border border-ivory/25 text-ivory/85">{x}</span>)}
    </div>
    <p className="eyebrow text-champagne mt-6 leading-relaxed">Estilos sugeridos</p>
    <p className="text-sm text-ivory/85 mt-2">{stylesFor(ev.id)}</p>
  </>
);

export const EventTypes = () => {
  const [active, setActive] = useState(EVENTS[0].id);
  const ev = EVENTS.find((e) => e.id === active);
  return (
    <section id="eventos" data-testid="events-section" className="bg-plum text-ivory py-24 md:py-36 relative grain">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 relative">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8"><SectionHead light eyebrow="Tipos de evento · 01—10" title="Una idea distinta para cada celebración" testid="events-title" /></div>
          <p className="lg:col-span-4 text-ivory/80 leading-relaxed mb-12 md:mb-16">Elegí tu evento y mirá cómo lo imaginamos. Las imágenes son propuestas de concepto creadas con IA para inspirarte.</p>
        </div>

        <div className="hidden lg:grid grid-cols-12 gap-14">
          <ul className="col-span-6 border-t border-ivory/15">
            {EVENTS.map((e, i) => (
              <li key={e.id}>
                <button data-testid={`event-row-${e.id}`} onMouseEnter={() => setActive(e.id)} onFocus={() => setActive(e.id)} onClick={() => setActive(e.id)} className={`w-full flex items-baseline gap-6 py-5 border-b border-ivory/15 text-left transition-[color,padding] duration-500 ${active === e.id ? "text-champagne pl-4" : "text-ivory/60 hover:text-ivory"}`}>
                  <span className="font-mono-x text-xs">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display uppercase tracking-[0.14em] text-3xl xl:text-4xl font-light">{e.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="col-span-6">
            <div className="sticky top-28 grid grid-cols-5 gap-8 items-end">
              <div className="col-span-3 aspect-[3/4] overflow-hidden bg-ink relative">
                <AnimatePresence mode="popLayout">
                  <motion.img key={ev.id} data-testid="event-active-image" src={ev.img} alt={`Decoración para ${ev.name}`} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 w-full h-full object-cover" />
                </AnimatePresence>
                <HeartButton item={{ key: `evento-${ev.id}`, type: "Evento", name: ev.name, img: ev.img }} className="absolute top-3 right-3" />
              </div>
              <div className="col-span-2 pb-2" data-testid="event-active-detail">
                <Detail ev={ev} />
                <Actions ev={ev} prefix="event" />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4" data-testid="events-carousel">
          {EVENTS.map((e, i) => (
            <article key={e.id} data-testid={`event-card-${e.id}`} className="snap-start shrink-0 w-[82%] sm:w-[46%]">
              <div className="aspect-[3/4] overflow-hidden bg-ink relative">
                <img src={e.img} alt={`Decoración para ${e.name}`} loading="lazy" className="w-full h-full object-cover" />
                <HeartButton item={{ key: `evento-${e.id}`, type: "Evento", name: e.name, img: e.img }} className="absolute top-3 right-3" />
                <span className="absolute top-4 left-4 font-mono-x text-xs text-ivory">{String(i + 1).padStart(2, "0")} / 10</span>
              </div>
              <h3 className="font-display uppercase tracking-[0.14em] text-2xl text-champagne mt-5 mb-3">{e.name}</h3>
              <Detail ev={e} />
              <Actions ev={e} prefix="event-card" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
