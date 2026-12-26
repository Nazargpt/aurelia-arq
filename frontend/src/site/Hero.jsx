import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { IMG } from "./content";
import { Media } from "./media";
import { scrollToId } from "./motion";

const ease = [0.22, 1, 0.36, 1];
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };

const Line = ({ children, i, className = "" }) => (
  <span className="block overflow-hidden pb-[0.1em]">
    <motion.span className={`block ${className}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease }}>
      {children}
    </motion.span>
  </span>
);

export const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  return (
    <section id="inicio" ref={ref} data-testid="hero-section" className="bg-ivory pt-[120px] md:pt-[150px]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } } }} className="grid lg:grid-cols-12 gap-x-8 gap-y-10 items-end">
          <h1 data-testid="hero-title" className="lg:col-span-8 font-display !font-light text-plum text-[3.2rem] sm:text-7xl lg:text-[6.5rem] xl:text-[7.5rem] leading-[0.95]">
            <Line i={0}>Arquitectura</Line>
            <Line i={1} className="text-taupe">para eventos</Line>
          </h1>
          <div className="lg:col-span-4 lg:pb-4">
            <motion.p variants={item} className="text-base md:text-lg leading-relaxed text-ink/75">
              Somos Guada y Juli, estudiantes de Arquitectura en la UBA. Diseñamos cada evento como se proyecta un espacio: con planta, paleta y cada detalle pensado.
            </motion.p>
            <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
              <button data-testid="hero-quote-btn" onClick={() => scrollToId("presupuesto")} className="group inline-flex items-center gap-3 bg-plum text-ivory eyebrow px-7 py-4 rounded-full hover:bg-ocean active:scale-95 transition-[background-color,transform] duration-300">
                Pedir presupuesto <ArrowDownRight size={16} className="transition-transform duration-300 group-hover:rotate-[-45deg]" />
              </button>
              <button data-testid="hero-services-btn" onClick={() => scrollToId("eventos")} className="link-line eyebrow text-plum px-2 py-4">Ver eventos</button>
            </motion.div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.6, ease }} className="mt-14 md:mt-20 relative overflow-hidden rounded-2xl bg-sand aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]">
          <motion.div style={{ y }} className="absolute inset-0 -top-[12%] h-[112%]">
            <Media slot="portada" src={IMG.hero} alt="Mesa ambientada con flores y velas" testid="hero-image" lazy={false} className="w-full h-full object-cover" />
          </motion.div>
          <span className="absolute left-5 bottom-5 eyebrow !text-[0.62rem] bg-ivory/90 text-plum px-4 py-2 rounded-full">CABA · Provincia de Buenos Aires</span>
        </motion.div>
      </div>
    </section>
  );
};
