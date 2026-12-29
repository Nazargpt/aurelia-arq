import { useState } from "react";
import { motion } from "framer-motion";
import { GALLERY } from "./content";
import { T, useT } from "./texts";
import { SectionHead } from "./motion";
import { HeartButton } from "./favorites";
import { Media } from "./media";
import { usePhotos } from "./photos";

export const REFERENCE = GALLERY.map((g, i) => ({ ...g, key: `ref-${g.title}`, slot: `galeria-${i}` }));

export const Gallery = () => {
  const real = usePhotos();
  const [cat, setCat] = useState("Todos");

  const isReal = real.length > 0;
  const t = useT();
  // Reference images carry the titles and categories set from the panel (their moodboard key stays the same).
  const all = isReal ? real : REFERENCE.map((g, i) => ({ ...g, title: t(`galeria.${i}.titulo`), cat: t(`galeria.${i}.categoria`) }));
  const cats = ["Todos", ...new Set(all.map((g) => g.cat))];
  const active = cats.includes(cat) ? cat : "Todos";
  const items = active === "Todos" ? all : all.filter((g) => g.cat === active);

  return (
    <section id="atmosferas" data-testid="gallery-section" className="pal-gallery bg-ocean text-ivory py-24 md:py-36">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <SectionHead light eyebrow={<T k={isReal ? "galeria.rotuloreal" : "galeria.rotulo"} />} title={<T k={isReal ? "galeria.tituloreal" : "galeria.titulo"} />} testid="gallery-title" />
        <div className="flex flex-wrap gap-2 mb-10">
          {cats.map((c) => (
            <button key={c} data-testid={`gallery-filter-${c.toLowerCase()}`} onClick={() => setCat(c)} className={`eyebrow px-5 py-2.5 rounded-full border transition-colors duration-300 ${active === c ? "bg-champagne text-plum border-champagne" : "border-ivory/30 text-ivory/85 hover:border-ivory"}`}>{c === "Todos" ? t("galeria.todos") : c}</button>
          ))}
        </div>
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g, i) => (
            <motion.figure layout key={g.key} data-testid={`gallery-item-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className={`group relative overflow-hidden rounded-3xl bg-black text-white ${i % 3 === 1 ? "lg:translate-y-12" : ""}`}>
              <div className="aspect-[4/5] overflow-hidden rounded-2xl">
                <Media slot={g.slot} src={g.img} alt={g.title} className="w-full h-full object-cover opacity-90 transition-[transform,opacity] duration-300 ease-out group-hover:scale-105 group-hover:opacity-100" />
              </div>
              <HeartButton item={{ key: g.key, type: "Foto", name: g.title, img: g.img }} className="absolute top-4 right-4" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 to-transparent">
                <span className="eyebrow text-white/80">{g.cat}</span>
                <span className="font-display block text-2xl mt-2">{g.title}</span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
