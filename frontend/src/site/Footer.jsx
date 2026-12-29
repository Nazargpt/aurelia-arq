import { Link } from "react-router-dom";
import { Monogram, Wordmark } from "./Brand";
import { useOwners } from "./live";
import { T } from "./texts";
import { ContactLinks } from "./Contact";

export const Footer = () => {
  const owners = useOwners();
  return (
  <footer data-testid="footer" className="pal-footer bg-ink text-ivory">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-24 pb-10">
      <div data-testid="footer-logo" className="text-champagne">
        <Monogram className="w-20 h-20 sm:w-28 sm:h-28 -ml-2" />
        <p className="font-display mt-6 text-5xl sm:text-7xl lg:text-8xl !tracking-[0.2em] leading-tight"><T k="marca.nombre" /></p>
        <p className="eyebrow mt-3 text-champagne/80"><T k="marca.bajada" /></p>
      </div>
      <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10 border-t border-ivory/15 pt-10">
        <div><Wordmark light /></div>
        <div>
          <p className="eyebrow text-sand mb-4"><T k="pie.whatsapp" /></p>
          {Object.values(owners).map((o) => (
            <a key={o.key} data-testid={`footer-wa-${o.key}`} href={`https://wa.me/${o.phone}`} target="_blank" rel="noreferrer" className="block text-sm text-ivory/85 hover:text-champagne transition-colors mb-2">{o.short} · {o.display}</a>
          ))}
        </div>
        <div>
          <p className="eyebrow text-sand mb-4"><T k="pie.zona" /></p>
          <p className="text-sm text-ivory/85"><T k="cobertura.zona1.titulo" /><br /><T k="cobertura.zona2.titulo" /></p>
        </div>
        <div>
          <p className="eyebrow text-sand mb-4"><T k="pie.redes" /></p>
          <ContactLinks prefix="footer" linkClassName="text-ivory/85 hover:text-champagne transition-colors" pendingClassName="text-ivory/70" />
        </div>
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-4 text-xs text-ivory/60">
        <span>© {new Date().getFullYear()} <T k="marca.nombre" /> · <T k="marca.bajada" /></span>
        <Link data-testid="footer-admin-link" to="/admin" className="hover:text-champagne transition-colors md:mr-56"><T k="pie.acceso" /></Link>
      </div>
    </div>
  </footer>
  );
};
