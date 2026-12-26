import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Wordmark } from "./Brand";
import { NAV } from "./content";
import { scrollToId } from "./motion";

export const Nav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id) => { setOpen(false); scrollToId(id); };

  return (
    <header data-testid="site-nav" className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 border-b ${scrolled || open ? "bg-ivory/85 backdrop-blur-xl border-sand/60" : "bg-transparent border-transparent"}`}>
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-[72px] flex items-center justify-between">
        <button data-testid="nav-logo" onClick={() => go("inicio")} aria-label="Inicio"><Wordmark /></button>
        <nav className="hidden lg:flex items-center gap-6 xl:gap-10">
          {NAV.map((n) => (
            <button key={n.id} data-testid={`nav-${n.id}`} onClick={() => go(n.id)} className="link-line eyebrow text-ink/80 hover:text-plum transition-colors">{n.label}</button>
          ))}
        </nav>
        <button data-testid="nav-cta" onClick={() => go("presupuesto")} className="hidden lg:inline-flex eyebrow bg-plum text-ivory px-6 py-3 rounded-full hover:bg-ocean transition-colors duration-500">Pedir presupuesto</button>
        <button data-testid="nav-menu-toggle" onClick={() => setOpen(!open)} className="lg:hidden p-2 text-plum" aria-label="Menú">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav data-testid="mobile-menu" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="lg:hidden overflow-hidden border-t border-sand/60">
            <div className="px-5 py-6 flex flex-col gap-5">
              {NAV.map((n) => (
                <button key={n.id} data-testid={`mobile-nav-${n.id}`} onClick={() => go(n.id)} className="font-display text-2xl tracking-[0.2em] uppercase text-plum text-left">{n.label}</button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
