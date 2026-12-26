import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { EVENTS, IMG } from "./content";
import { scrollToId } from "./motion";

const LINES = ["Arquitectura", "para", "eventos"];
const ease = [0.22, 1, 0.36, 1];
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };

const Line = ({ children, i, className = "" }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span className={`block ${className}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease }}>
      {children}
    </motion.span>
  </span>
);

const Tag = ({ children, className, delay }) => (
  <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, type: "spring", stiffness: 260, damping: 18 }} className={`absolute z-20 eyebrow px-4 py-2.5 rounded-full shadow-lg ${className}`}>
    {children}
  </motion.span>
);

// Two layered, tilted photo cards with a light scroll parallax.
const Stack = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const up = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const down = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const card = "absolute overflow-hidden rounded-3xl ring-1 ring-black/5 shadow-2xl bg-sand";
  return (
    <div ref={ref} className="relative w-full max-w-[540px] ml-auto aspect-[5/6]">
      <motion.div style={{ y: down }} initial={{ opacity: 0, rotate: 0, x: 40 }} animate={{ opacity: 1, rotate: 4, x: 0 }} transition={{ duration: 0.9, delay: 0.25, ease }} whileHover={{ rotate: 1, scale: 1.02 }} className={`${card} right-0 top-0 w-[62%] aspect-[3/4]`}>
        <img src={EVENTS[0].img} alt="Mesa imperial de casamiento con instalación floral" className="w-full h-full object-cover" />
      </motion.div>
      <motion.div style={{ y: up }} initial={{ opacity: 0, rotate: 0, x: -40 }} animate={{ opacity: 1, rotate: -3, x: 0 }} transition={{ duration: 0.9, delay: 0.4, ease }} whileHover={{ rotate: -1, scale: 1.02 }} className={`${card} left-0 bottom-0 w-[64%] aspect-[4/5]`}>
        <img data-testid="hero-image" src={IMG.hero} alt="Mesa ambientada con flores y velas" className="w-full h-full object-cover" />
      </motion.div>
      <Tag delay={0.9} className="left-[4%] top-[14%] bg-plum text-ivory">Arquitectura · UBA</Tag>
      <Tag delay={1.05} className="right-[2%] bottom-[10%] bg-[#FDE047] text-[#0F172A]">CABA + Provincia</Tag>
    </div>
  );
};

export const Hero = () => (
  <section id="inicio" data-testid="hero-section" className="relative min-h-[100svh] pt-[120px] pb-16 overflow-hidden bg-ivory">
    <div aria-hidden className="absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full bg-champagne/60 blur-3xl" />
    <div className="relative max-w-[1440px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-14 lg:gap-8 items-center">
      <motion.div className="lg:col-span-7" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } } }}>
        <motion.p variants={item} className="eyebrow inline-flex items-center gap-2 bg-ocean/10 text-ocean px-4 py-2 rounded-full mb-8">
          <span className="w-2 h-2 rounded-full bg-ocean" /> Organización & decoración de eventos
        </motion.p>
        <h1 data-testid="hero-title" className="font-display !font-extrabold text-plum text-[3rem] sm:text-7xl lg:text-[5.2rem] xl:text-[6.4rem] leading-[0.95]">
          <Line i={0}>{LINES[0]}</Line>
          <Line i={1} className="text-ocean">{LINES[1]} {LINES[2]}</Line>
        </h1>
        <motion.p variants={item} className="mt-8 max-w-xl text-base md:text-lg leading-relaxed text-ink/75">
          Somos Guada y Juli, estudiantes de Arquitectura en la UBA. Diseñamos casamientos, cumpleaños, desfiles y eventos de marca como se proyecta un espacio: con planta, paleta y cada detalle pensado.
        </motion.p>
        <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-3">
          <button data-testid="hero-quote-btn" onClick={() => scrollToId("presupuesto")} className="group inline-flex items-center gap-3 bg-ocean text-white eyebrow px-7 py-4 rounded-full shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-[transform,box-shadow] duration-200">
            Pedir presupuesto <ArrowDownRight size={16} className="transition-transform duration-300 group-hover:rotate-[-45deg]" />
          </button>
          <button data-testid="hero-services-btn" onClick={() => scrollToId("eventos")} className="eyebrow text-plum px-7 py-4 rounded-full border border-plum/20 hover:border-plum hover:-translate-y-0.5 active:scale-95 transition-[transform,border-color] duration-200">Ver eventos</button>
        </motion.div>
      </motion.div>
      <div className="lg:col-span-5 px-2 sm:px-0"><Stack /></div>
    </div>
  </section>
);
