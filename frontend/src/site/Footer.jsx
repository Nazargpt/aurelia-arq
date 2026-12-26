import { Link } from "react-router-dom";
import { Instagram } from "lucide-react";
import { Wordmark } from "./Brand";
import { OWNERS } from "./content";

export const Footer = () => (
  <footer data-testid="footer" className="bg-ink text-ivory">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-24 pb-10">
      <p className="font-display font-light uppercase tracking-[0.2em] text-4xl sm:text-6xl lg:text-7xl text-champagne leading-none">Guada <span className="italic normal-case text-sand">&</span> Juli</p>
      <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10 border-t border-ivory/15 pt-10">
        <div><Wordmark light /></div>
        <div>
          <p className="eyebrow text-sand mb-4">WhatsApp</p>
          {Object.values(OWNERS).map((o) => (
            <a key={o.key} data-testid={`footer-wa-${o.key}`} href={`https://wa.me/${o.phone}`} target="_blank" rel="noreferrer" className="block text-sm text-ivory/85 hover:text-champagne transition-colors mb-2">{o.short} · {o.display}</a>
          ))}
        </div>
        <div>
          <p className="eyebrow text-sand mb-4">Zona</p>
          <p className="text-sm text-ivory/85">CABA<br />Provincia de Buenos Aires</p>
        </div>
        <div>
          <p className="eyebrow text-sand mb-4">Redes</p>
          <span data-testid="footer-instagram" className="inline-flex items-center gap-2 text-sm text-ivory/70"><Instagram size={16} /> Instagram · próximamente</span>
        </div>
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-4 text-xs text-ivory/60">
        <span>© {new Date().getFullYear()} Guada & Juli · Estudio de eventos</span>
        <Link data-testid="footer-admin-link" to="/admin" className="hover:text-champagne transition-colors">Acceso estudio</Link>
      </div>
    </div>
  </footer>
);
