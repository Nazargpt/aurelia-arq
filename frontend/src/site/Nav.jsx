import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Wordmark } from "./Brand";
import { NAV } from "./content";
import { scrollToId } from "./motion";
import { useT } from "./texts";

export const Nav = () => {
  const [open, setOpen] = useState(false);
  // While the opening presentation is behind the menu, the menu is clear with golden lettering.
  const [onIntro, setOnIntro] = useState(true);

  useEffect(() => {
    const onScroll = () => setOnIntro((document.getElementById("presentacion")?.getBoundingClientRect().bottom ?? 0) > 72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id) => { setOpen(false); scrollToId(id); };
  const t = useT();
  // An item whose label was left empty in the panel is taken off the menu.
  const items = NAV.map((n) => ({ ...n, label: t(`menu.${n.id}`) })).filter((n) => n.label);

  const gold = onIntro && !open;
  return (
    <header data-testid="site-nav" data-gold={gold} className={`fixed top-0 inset-x-0 z-50 border-b transition-[background-color,border-color] duration-500 ${gold ? "bg-transparent border-transparent" : "bg-ivory/90 border-sand/60 backdrop-blur-xl text-ink"}`}>
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-[72px] flex items-center justify-between">
        <button data-testid="nav-logo" onClick={() => { setOpen(false); if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Inicio"><Wordmark gold={gold} /></button>
        <nav className="hidden lg:flex items-center gap-6 xl:gap-10">
          {items.map((n) => (
            <button key={n.id} data-testid={`nav-${n.id}`} onClick={() => go(n.id)} className={`link-line eyebrow transition-colors duration-500 ${gold ? "text-[#C8A46A] hover:text-[#EBD3A6]" : "text-ink/80 hover:text-plum"}`}>{n.label}</button>
          ))}
        </nav>
        <div className="flex items-center gap-2 lg:gap-4">
          <button data-testid="nav-cta" onClick={() => go("presupuesto")} className={`hidden lg:inline-flex eyebrow px-6 py-3 rounded-full border transition-colors duration-500 ${gold ? "border-[#C8A46A] text-[#C8A46A] hover:bg-[#C8A46A] hover:text-[#2B1013]" : "border-plum bg-plum text-ivory hover:bg-ocean hover:border-ocean"}`}>{t("menu.boton")}</button>
          <Link data-testid="nav-login-link" to="/admin" aria-label="Ingresar al panel" title="Ingresar al panel" className={`w-11 h-11 grid place-items-center rounded-full border transition-colors duration-500 ${gold ? "border-[#C8A46A]/50 text-[#C8A46A] hover:bg-[#C8A46A] hover:text-[#2B1013]" : "border-plum/30 text-plum hover:bg-plum hover:text-ivory"}`}><User size={18} /></Link>
          <button data-testid="nav-menu-toggle" onClick={() => setOpen(!open)} className={`lg:hidden p-2 transition-colors duration-500 ${gold ? "text-[#C8A46A]" : "text-plum"}`} aria-label="Menú">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav data-testid="mobile-menu" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="lg:hidden overflow-hidden border-t border-sand/60">
            <div className="px-5 py-6 flex flex-col gap-5">
              {items.map((n) => (
                <button key={n.id} data-testid={`mobile-nav-${n.id}`} onClick={() => go(n.id)} className="font-display text-2xl text-plum text-left">{n.label}</button>
              ))}
              <Link data-testid="mobile-nav-login" to="/admin" className="eyebrow text-taupe flex items-center gap-2 pt-4 border-t border-sand/60"><User size={16} /> {t("menu.ingreso")}</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
