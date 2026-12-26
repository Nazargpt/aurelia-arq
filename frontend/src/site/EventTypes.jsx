import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { EVENTS, STYLES } from "./content";
import { SectionHead, scrollToId } from "./motion";
import { HeartButton } from "./favorites";
import { Media as SlotMedia, useMedia } from "./media";
import { usePhotos } from "./photos";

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
    <button data-testid={`${prefix}-quote-${ev.id}`} onClick={() => pickEvent(ev.name)} className="eyebrow inline-flex items-center gap-2 bg-ivory text-plum px-6 py-3.5 rounded-full hover:bg-champagne hover:-translate-y-0.5 transition-[background-color,transform] transition-colors duration-300">Pedir presupuesto <ArrowUpRight size={14} /></button>
    <button data-testid={`${prefix}-styles-${ev.id}`} onClick={() => seeStyles(ev.id)} className="eyebrow px-6 py-3.5 rounded-full border border-ivory/40 text-ivory hover:border-ivory transition-colors duration-300">Ver estilos</button>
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

// Concept image plus the real photos uploaded for this event type; thumbnails switch the main image.
const Media = ({ ev, photos, prefix, corner }) => {
  const [sel, setSel] = useState(null);
  const own = !!useMedia()[`evento-${ev.id}`];
  const real = photos.find((p) => p.key === sel);
  const shown = real
    ? { key: real.key, type: "Foto", name: real.title, img: real.img, label: `Foto real · ${real.title}` }
    : { key: `evento-${ev.id}`, type: "Evento", name: ev.name, img: ev.img, label: own ? "Nuestro trabajo" : "Concepto · IA" };
  const thumb = (on) => `shrink-0 w-16 h-16 overflow-hidden border-2 transition-colors duration-300 ${on ? "border-champagne" : "border-transparent opacity-80 hover:opacity-100"}`;
  return (
    <div>
      <div className="aspect-[3/4] overflow-hidden rounded-3xl bg-ink relative">
        <AnimatePresence mode="popLayout">
          <motion.div key={shown.key} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
            <SlotMedia testid={`${prefix}-image-${ev.id}`} slot={real ? undefined : `evento-${ev.id}`} src={shown.img} alt={real ? real.title : `Decoración para ${ev.name}`} className="w-full h-full object-cover" />
          </motion.div>
        </AnimatePresence>
        <HeartButton item={{ key: shown.key, type: shown.type, name: shown.name, img: shown.img }} className="absolute top-3 right-3" />
        {corner && <span className="absolute top-4 left-4 font-mono-x text-xs text-white">{corner}</span>}
        <span data-testid={`${prefix}-image-label-${ev.id}`} className="absolute left-3 bottom-3 eyebrow !text-[0.6rem] bg-black/55 backdrop-blur-md text-white px-3 py-1.5 rounded-full max-w-[85%] truncate">{shown.label}</span>
      </div>
      {photos.length > 0 && (
        <div data-testid={`${prefix}-real-photos-${ev.id}`} className="mt-3">
          <p className="eyebrow !text-[0.6rem] text-champagne mb-2">Fotos reales de nuestros eventos</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button data-testid={`${prefix}-thumb-concept-${ev.id}`} onClick={() => setSel(null)} aria-label="Ver imagen de concepto" className={thumb(!real)}><img src={ev.img} alt="" className="w-full h-full object-cover" /></button>
            {photos.map((p) => (
              <button key={p.key} data-testid={`${prefix}-thumb-${p.key}`} onClick={() => setSel(p.key)} aria-label={`Ver foto real: ${p.title}`} className={thumb(sel === p.key)}><img src={p.img} alt="" loading="lazy" className="w-full h-full object-cover" /></button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const EventTypes = () => {
  const [active, setActive] = useState(EVENTS[0].id);
  const ev = EVENTS.find((e) => e.id === active);
  const photos = usePhotos();
  // Hover intent: crossing other rows on the way to the image must not switch the event.
  const timer = useRef(null);
  const hover = (id) => { clearTimeout(timer.current); timer.current = setTimeout(() => setActive(id), 180); };
  const leave = () => clearTimeout(timer.current);
  const realFor = (e) => photos.filter((p) => p.cat === e.name);
  return (
    <section id="eventos" data-testid="events-section" className="pal-events bg-plum text-ivory py-24 md:py-36 relative">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 relative">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8"><SectionHead light eyebrow="Tipos de evento · 01—10" title="Una idea distinta para cada celebración" testid="events-title" /></div>
          <p className="lg:col-span-4 text-ivory/80 leading-relaxed mb-12 md:mb-16">Elegí tu evento y mirá cómo lo imaginamos. Las imágenes de concepto están creadas con IA; cuando hay fotos reales de nuestros eventos, las ves al lado.</p>
        </div>

        <div className="hidden lg:grid grid-cols-12 gap-14">
          <ul className="col-span-6 border-t border-ivory/15">
            {EVENTS.map((e, i) => (
              <li key={e.id}>
                <button data-testid={`event-row-${e.id}`} onMouseEnter={() => hover(e.id)} onMouseLeave={leave} onFocus={() => setActive(e.id)} onClick={() => setActive(e.id)} className={`w-full flex items-baseline gap-6 py-5 border-b border-ivory/15 text-left transition-[color,padding] duration-300 ${active === e.id ? "text-champagne pl-4" : "text-ivory/60 hover:text-ivory"}`}>
                  <span className="font-mono-x text-xs">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-3xl xl:text-4xl">{e.name}</span>
                  {realFor(e).length > 0 && <span className="eyebrow !text-[0.6rem] ml-auto pr-2">{realFor(e).length} {realFor(e).length === 1 ? "foto real" : "fotos reales"}</span>}
                </button>
              </li>
            ))}
          </ul>
          <div className="col-span-6">
            <div className="sticky top-28 grid grid-cols-5 gap-8 items-start">
              <div className="col-span-3"><Media key={ev.id} ev={ev} photos={realFor(ev)} prefix="event" /></div>
              <div className="col-span-2" data-testid="event-active-detail">
                <Detail ev={ev} />
                <Actions ev={ev} prefix="event" />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-pl-5 pb-4" data-testid="events-carousel">
          {EVENTS.map((e, i) => (
            <article key={e.id} data-testid={`event-card-${e.id}`} className="snap-start shrink-0 w-[82%] sm:w-[46%]">
              <Media ev={e} photos={realFor(e)} prefix="event-card" corner={`${String(i + 1).padStart(2, "0")} / 10`} />
              <h3 className="font-display text-2xl text-champagne mt-5 mb-3">{e.name}</h3>
              <Detail ev={e} />
              <Actions ev={e} prefix="event-card" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
