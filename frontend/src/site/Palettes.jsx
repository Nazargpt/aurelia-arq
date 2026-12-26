import { useState } from "react";
import { PALETTES } from "./content";
import { SectionHead, scrollToId } from "./motion";

export const pickPalette = (id) => {
  window.dispatchEvent(new CustomEvent("pick-palette", { detail: id }));
  scrollToId("presupuesto");
};

export const Palettes = () => {
  const [active, setActive] = useState(PALETTES[0].id);
  return (
    <section id="paletas" data-testid="palettes-section" className="pal-palettes bg-cream text-ink py-24 md:py-36 relative">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 relative">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8"><SectionHead eyebrow="Paletas combinadas" title="Cada evento empieza por un color" testid="palettes-title" /></div>
          <p className="lg:col-span-4 text-ink/75 leading-relaxed mb-12 md:mb-16">Seis combinaciones de tres colores: base, acento y detalle. Elegí la que más te represente y la sumamos a tu pedido.</p>
        </div>
        <div className="flex flex-col md:flex-row md:h-[520px] gap-2">
          {PALETTES.map((p) => {
            const on = active === p.id;
            return (
              <button
                key={p.id}
                data-testid={`palette-${p.id}`}
                onMouseEnter={() => setActive(p.id)}
                onFocus={() => setActive(p.id)}
                onClick={() => pickPalette(p.id)}
                style={{ backgroundColor: p.hex, color: p.text, flexGrow: on ? 4 : 1 }}
                className="relative overflow-hidden rounded-2xl ring-1 ring-white/20 text-left min-h-[96px] md:min-h-0 md:basis-0 p-6 md:p-8 flex flex-col justify-between transition-[flex-grow] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
              >
                <span className="flex gap-1.5">{p.colors.map((c) => <span key={c} className="w-7 h-7 rounded-full ring-1 ring-black/10" style={{ background: c }} />)}</span>
                <span>
                  <span className={`font-display block text-2xl md:text-3xl ${on ? "" : "md:[writing-mode:vertical-rl] md:rotate-180"}`}>{p.name}</span>
                  <span className={`block mt-3 text-sm transition-opacity duration-300 ${on ? "opacity-90" : "opacity-90 md:opacity-0"}`}>{p.mood}</span>
                  <span className={`eyebrow block mt-4 underline underline-offset-4 transition-opacity duration-300 ${on ? "opacity-100" : "md:opacity-0"}`}>Elegir esta paleta</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
