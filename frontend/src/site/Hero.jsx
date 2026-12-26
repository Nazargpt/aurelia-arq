import { useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { IMG } from "./content";
import { scrollToId } from "./motion";

const LINES = ["Arquitectura", "para lo", "efímero"];
const ease = [0.22, 1, 0.36, 1];

const Line = ({ children, i, className = "" }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span className={`block ${className}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.2, delay: 0.25 + i * 0.14, ease }}>
      {children}
    </motion.span>
  </span>
);

const Badge = () => (
  <div className="absolute -left-10 bottom-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-ivory/90 backdrop-blur-md flex items-center justify-center shadow-[0_20px_60px_-20px_rgba(62,30,40,0.35)]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 spin-slow">
      <defs><path id="c" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
      <text fontFamily="Space Mono" fontSize="7.4" letterSpacing="2.6" fill="#3E1E28"><textPath href="#c">ARQUITECTURA UBA · ESTUDIO DE EVENTOS · </textPath></text>
    </svg>
    <span className="font-display text-2xl text-plum">G&J</span>
  </div>
);

const ArchImage = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 80, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 80, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }} style={{ perspective: 1200 }} className="relative w-full max-w-[520px] ml-auto">
      <motion.div style={{ rotateX: rx, rotateY: ry }} initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: 1.6, delay: 0.4, ease }} className="relative aspect-[4/5] rounded-t-full overflow-hidden bg-sand">
        <motion.img style={{ y, scale: 1.2 }} src={IMG.hero} alt="Mesa de casamiento ambientada con flores y velas" className="absolute inset-0 w-full h-full object-cover" data-testid="hero-image" />
        <div className="absolute inset-0 bg-gradient-to-t from-plum/40 to-transparent" />
      </motion.div>
      <div className="absolute -top-4 -right-4 w-full h-full rounded-t-full border border-gold/60 pointer-events-none -z-10" />
      <Badge />
    </div>
  );
};

export const Hero = () => (
  <section id="inicio" data-testid="hero-section" className="relative min-h-[100svh] pt-[110px] pb-16 blueprint overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
      <div className="lg:col-span-7">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 1 }} className="eyebrow text-taupe mb-8 flex items-center gap-4">
          <span className="w-10 h-px bg-gold" /> Organización & decoración de eventos
        </motion.p>
        <h1 data-testid="hero-title" className="font-display font-light uppercase text-plum tracking-[0.1em] text-[2.3rem] sm:text-6xl lg:text-[4.2rem] xl:text-[5rem] leading-[0.98]">
          <Line i={0}>{LINES[0]}</Line>
          <Line i={1} className="italic normal-case tracking-[0.04em] text-sage pl-[12%]">{LINES[1]}</Line>
          <Line i={2}>{LINES[2]}</Line>
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 1, ease }} className="mt-10 max-w-xl">
          <p className="text-base md:text-lg font-light leading-relaxed text-ink/80">
            Somos Guada y Juli, estudiantes de Arquitectura en la UBA. Diseñamos casamientos, cumpleaños, desfiles y eventos de marca como se proyecta un espacio: con planta, paleta y cada detalle pensado.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button data-testid="hero-quote-btn" onClick={() => scrollToId("presupuesto")} className="group inline-flex items-center gap-3 bg-plum text-ivory eyebrow px-7 py-4 rounded-full hover:bg-ocean transition-colors duration-500">
              Pedir presupuesto <ArrowDownRight size={16} className="transition-transform duration-500 group-hover:rotate-[-45deg]" />
            </button>
            <button data-testid="hero-services-btn" onClick={() => scrollToId("servicios")} className="eyebrow text-plum px-7 py-4 rounded-full border border-plum/30 hover:border-plum transition-colors duration-500">Ver servicios</button>
          </div>
        </motion.div>
      </div>
      <div className="lg:col-span-5 px-6 sm:px-0"><ArchImage /></div>
    </div>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="hidden md:flex max-w-[1440px] mx-auto px-10 mt-16 justify-between eyebrow text-taupe">
      <span>CABA — Provincia de Buenos Aires</span><span>Desde la arquitectura</span><span>Scroll ↓</span>
    </motion.div>
  </section>
);
