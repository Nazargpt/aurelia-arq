import { MapPin } from "lucide-react";
import { IMG } from "./content";
import { Media } from "./media";
import { T } from "./texts";
import { Reveal } from "./motion";

export const Coverage = () => (
  <section data-testid="coverage-section" className="pal-coverage relative bg-sage text-ivory overflow-hidden">
    <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2">
      <div className="px-5 sm:px-10 py-24 md:py-32">
        <Reveal>
          <p className="eyebrow text-ivory/85 mb-6"><T k="cobertura.rotulo" /></p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] max-w-[9ch]"><T k="cobertura.titulo" /></h2>
        </Reveal>
        <div className="mt-14 grid sm:grid-cols-2 gap-8">
          {[{ t: "CABA", d: "Salones, terrazas, estudios, galerías y casas en toda la Ciudad." }, { t: "Provincia de Buenos Aires", d: "Quintas, estancias y espacios al aire libre. Logística coordinada." }].map((z, i) => (
            <Reveal key={z.t} delay={i * 0.12}>
              <div data-testid={`zone-${i}`} className="border-t border-ivory/40 pt-6">
                <MapPin size={18} className="text-champagne mb-4" />
                <h3 className="font-display text-2xl">{z.t}</h3>
                <p className="text-sm text-ivory/90 mt-2 leading-relaxed">{z.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="relative min-h-[360px] lg:min-h-full">
        <Media slot="cobertura" src={IMG.outdoor} alt="Ceremonia al aire libre en provincia" className="absolute inset-0 w-full h-full object-cover" />
      </div>
    </div>
  </section>
);
