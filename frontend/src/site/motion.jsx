import { useEffect } from "react";
import Lenis from "lenis";
import { motion } from "framer-motion";

export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
};

export const useLenis = () => {
  useEffect(() => {
    // Always open at the top: a reload must not land halfway down the opening presentation.
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const lenis = new Lenis({ duration: 1, smoothWheel: true });
    window.__lenis = lenis;
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.__lenis = null; };
  }, []);
};

export const Reveal = ({ children, delay = 0, className = "", y = 20 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export const SectionHead = ({ eyebrow, title, light = false, testid }) => (
  <Reveal className="mb-12 md:mb-16 max-w-3xl">
    <p className={`eyebrow mb-5 ${light ? "text-champagne" : "text-taupe"}`}>{eyebrow}</p>
    <h2 data-testid={testid} className={`font-display text-2xl sm:text-3xl lg:text-[2.6rem] !leading-[1.25] ${light ? "text-ivory" : "text-plum"}`}>
      {title}
    </h2>
  </Reveal>
);
