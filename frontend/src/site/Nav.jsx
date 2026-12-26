import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import { Link } from "react-router-dom";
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
    <header data-testid="site-nav" className={`fixed top-0 inset-x-0 z-50 text-ink border-b border-sand/60 backdrop-blur-xl transition-[background-color] duration-300 ${scrolled || open ? "bg-ivory/90" : "bg-ivory/75"}`}>
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-[72px] flex items-center justify-between">
        <button data-testid="nav-logo" onClick={() => go("inicio")} aria-label="Inicio"><Wordmark /></button>
        <nav className="hidden lg:flex items-center gap-6 xl:gap-10">
          {NAV.map((n) => (
            <button key={n.id} data-testid={`nav-${n.id}`} onClick={() => go(n.id)} className="link-line eyebrow text-ink/80 hover:text-plum transition-colors">{n.label}</button>
          ))}
        </nav>
        <div className="flex items-center gap-2 lg:gap-4">
          <button data-testid="nav-cta" onClick={() => go("presupuesto")} className="hidden lg:inline-flex eyebrow bg-plum text-ivory px-6 py-3 rounded-full hover:bg-ocean transition-colors duration-300">Pedir presupuesto</button>
          <Link data-testid="nav-login-link" to="/admin" aria-label="Ingresar al panel" title="Ingresar al panel" className="w-11 h-11 grid place-items-center rounded-full border border-plum/30 text-plum hover:bg-plum hover:text-ivory transition-colors duration-300"><User size={18} /></Link>
          <button data-testid="nav-menu-toggle" onClick={() => setOpen(!open)} className="lg:hidden p-2 text-plum" aria-label="Menú">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav data-testid="mobile-menu" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="lg:hidden overflow-hidden border-t border-sand/60">
            <div className="px-5 py-6 flex flex-col gap-5">
              {NAV.map((n) => (
                <button key={n.id} data-testid={`mobile-nav-${n.id}`} onClick={() => go(n.id)} className="font-display text-2xl text-plum text-left">{n.label}</button>
              ))}
              <Link data-testid="mobile-nav-login" to="/admin" className="eyebrow text-taupe flex items-center gap-2 pt-4 border-t border-sand/60"><User size={16} /> Ingresar al panel</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
