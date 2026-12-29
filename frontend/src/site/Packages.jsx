import { Check } from "lucide-react";
import { useContent } from "./live";
import { Reveal, scrollToId } from "./motion";
import { T } from "./texts";

const pickPackage = (p) => {
  window.dispatchEvent(new CustomEvent("pick-package", { detail: { name: p.name, services: p.services } }));
  scrollToId("presupuesto");
};

// Offers the owners put together from the panel: several services asked for at once.
export const Packages = () => {
  const { packages, services } = useContent();
  if (packages.length === 0) return null;
  const title = (id) => services.find((s) => s.id === id)?.title;
  return (
    <div data-testid="packages-block" className="mt-20 md:mt-28">
      <p className="eyebrow text-taupe mb-4"><T k="paquetes.rotulo" /></p>
      <h3 className="font-display text-3xl md:text-4xl text-plum mb-10 max-w-2xl"><T k="paquetes.titulo" /></h3>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {packages.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 0.08} className="h-full">
            <article data-testid={`package-${p.id}`} className="h-full flex flex-col bg-ivory border border-sand rounded-2xl p-7 md:p-8">
              <span className="eyebrow !text-[0.62rem] text-taupe">{p.services.length} <T k="paquetes.unidad" /></span>
              <h4 className="font-display text-2xl text-plum mt-3">{p.name}</h4>
              {p.text && <p className="text-sm text-ink/75 leading-relaxed mt-3">{p.text}</p>}
              <ul className="mt-6 space-y-2 text-sm text-ink/85 flex-1">
                {p.services.map((id) => <li key={id} className="flex items-start gap-3"><Check size={15} className="text-gold mt-0.5 shrink-0" />{title(id)}</li>)}
              </ul>
              <button data-testid={`package-pick-${p.id}`} onClick={() => pickPackage(p)} className="mt-8 self-start eyebrow bg-plum text-ivory px-6 py-3.5 rounded-full hover:bg-ocean transition-colors duration-300"><T k="paquetes.boton" /></button>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
};
