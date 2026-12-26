import { OWNERS, STEPS } from "./content";
import { Reveal, SectionHead } from "./motion";

const Founder = ({ o, i }) => (
  <Reveal delay={i * 0.12} className="border-t border-plum/25 pt-8">
    <div className="flex items-start justify-between gap-6">
      <div>
        <p className="eyebrow text-taupe mb-4">Co-fundadora · 0{i + 1}</p>
        <h3 data-testid={`founder-${o.key}`} className="font-display text-3xl md:text-4xl text-plum">{o.name}</h3>
        <p className="mt-3 text-ink/75">Estudiante de Arquitectura — Universidad de Buenos Aires</p>
      </div>
      <span className="font-display text-6xl md:text-7xl text-gold/80 leading-none">{o.short[0]}</span>
    </div>
  </Reveal>
);

export const Studio = () => (
  <section id="estudio" data-testid="studio-section" className="pal-studio bg-ivory text-ink"><div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-24 md:py-36">
    <div className="grid lg:grid-cols-12 gap-14">
      <div className="lg:col-span-5">
        <SectionHead eyebrow="El estudio" title="Dos arquitectas en formación, un mismo criterio" testid="studio-title" />
        <Reveal><p className="text-ink/80 leading-relaxed text-base md:text-lg font-light">Pensamos cada evento como un proyecto: estudiamos el espacio, dibujamos la planta, elegimos materiales y cuidamos la luz. La mirada de la arquitectura aplicada a la emoción de un día único.</p></Reveal>
      </div>
      <div className="lg:col-span-6 lg:col-start-7 flex flex-col gap-12 lg:pt-24">
        {Object.values(OWNERS).map((o, i) => <Founder key={o.key} o={o} i={i} />)}
      </div>
    </div>

    <div className="mt-28 md:mt-40">
      <Reveal><p className="eyebrow text-taupe mb-10">Método de trabajo</p></Reveal>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-sand rounded-3xl overflow-hidden border border-sand">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.1} className="bg-ivory p-8 h-full group">
            <div data-testid={`step-${s.n}`} className="h-full">
              <span className="font-mono-x text-sm text-gold">{s.n} /</span>
              <h4 className="font-display text-3xl text-plum mt-8 mb-4 transition-transform duration-300 group-hover:translate-x-2">{s.title}</h4>
              <p className="text-sm text-ink/75 leading-relaxed">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </div></section>
);
