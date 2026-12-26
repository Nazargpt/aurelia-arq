import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { GALLERY } from "./content";
import { SectionHead } from "./motion";
import { HeartButton } from "./moodboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const REFERENCE = GALLERY.map((g) => ({ ...g, key: `ref-${g.title}` }));

export const Gallery = () => {
  const [real, setReal] = useState([]);
  const [cat, setCat] = useState("Todos");

  useEffect(() => {
    axios.get(`${API}/photos`).then((res) => {
      if (!Array.isArray(res.data)) return;
      setReal(res.data.map((p) => ({ key: `foto-${p.id}`, cat: p.category, title: p.title, img: `${API}/photos/${p.id}/file` })));
    }).catch(() => {});
  }, []);

  const isReal = real.length > 0;
  const all = isReal ? real : REFERENCE;
  const cats = ["Todos", ...new Set(all.map((g) => g.cat))];
  const active = cats.includes(cat) ? cat : "Todos";
  const items = active === "Todos" ? all : all.filter((g) => g.cat === active);

  return (
    <section id="atmosferas" data-testid="gallery-section" className="bg-ocean text-ivory py-24 md:py-36">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <SectionHead light eyebrow={isReal ? "Nuestros eventos" : "Atmósferas de referencia"} title={isReal ? "Espacios que proyectamos" : "Espacios que nos inspiran"} testid="gallery-title" />
        <div className="flex flex-wrap gap-2 mb-10">
          {cats.map((c) => (
            <button key={c} data-testid={`gallery-filter-${c.toLowerCase()}`} onClick={() => setCat(c)} className={`eyebrow px-5 py-2.5 rounded-full border transition-colors duration-500 ${active === c ? "bg-champagne text-plum border-champagne" : "border-ivory/30 text-ivory/85 hover:border-ivory"}`}>{c}</button>
          ))}
        </div>
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g, i) => (
            <motion.figure layout key={g.key} data-testid={`gallery-item-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className={`group relative overflow-hidden bg-ink ${i % 3 === 1 ? "lg:translate-y-12" : ""}`}>
              <div className="aspect-[4/5] overflow-hidden">
                <img src={g.img} alt={g.title} loading="lazy" className="w-full h-full object-cover opacity-90 transition-[transform,opacity] duration-1000 ease-out group-hover:scale-105 group-hover:opacity-100" />
              </div>
              <HeartButton item={{ key: g.key, type: "Foto", name: g.title, img: g.img }} className="absolute top-4 right-4" />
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
