import { useState } from "react";
import { motion } from "framer-motion";
import { GALLERY } from "./content";
import { SectionHead } from "./motion";

const CATS = ["Todos", "Bodas", "Desfiles", "Amoblamiento", "Tarjetería"];

export const Gallery = () => {
  const [cat, setCat] = useState("Todos");
  const items = cat === "Todos" ? GALLERY : GALLERY.filter((g) => g.cat === cat);
  return (
    <section id="atmosferas" data-testid="gallery-section" className="bg-ocean text-ivory py-24 md:py-36">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <SectionHead light eyebrow="Atmósferas de referencia" title="Espacios que nos inspiran" testid="gallery-title" />
        <div className="flex flex-wrap gap-2 mb-10">
          {CATS.map((c) => (
            <button key={c} data-testid={`gallery-filter-${c.toLowerCase()}`} onClick={() => setCat(c)} className={`eyebrow px-5 py-2.5 rounded-full border transition-colors duration-500 ${cat === c ? "bg-champagne text-plum border-champagne" : "border-ivory/30 text-ivory/85 hover:border-ivory"}`}>{c}</button>
          ))}
        </div>
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g, i) => (
            <motion.figure layout key={g.title} data-testid={`gallery-item-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className={`group relative overflow-hidden bg-ink ${i % 3 === 1 ? "lg:translate-y-12" : ""}`}>
              <div className="aspect-[4/5] overflow-hidden">
                <img src={g.img} alt={g.title} loading="lazy" className="w-full h-full object-cover opacity-90 transition-[transform,opacity] duration-[1400ms] ease-out group-hover:scale-105 group-hover:opacity-100" />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-ink/90 to-transparent">
                <span className="eyebrow text-champagne">{g.cat}</span>
                <span className="font-display block text-2xl mt-2">{g.title}</span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
