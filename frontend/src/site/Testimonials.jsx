import { useEffect, useState } from "react";
import axios from "axios";
import { T } from "./texts";
import { Reveal, SectionHead } from "./motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Only real opinions loaded from the panel are shown; the section stays hidden until there is one.
export const Testimonials = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    axios.get(`${API}/testimonials`).then((res) => setItems(Array.isArray(res.data) ? res.data : [])).catch(() => {});
  }, []);
  if (items.length === 0) return null;
  const [first, ...rest] = items;
  return (
    <section id="opiniones" data-testid="testimonials-section" className="pal-testimonials bg-cream text-ink py-24 md:py-36 relative">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 relative">
        <SectionHead eyebrow={<T k="opiniones.rotulo" />} title={<T k="opiniones.titulo" />} testid="testimonials-title" />
        <div className="grid lg:grid-cols-12 gap-x-14 gap-y-12">
          <Reveal className="lg:col-span-7">
            <figure data-testid={`testimonial-${first.id}`}>
              <span aria-hidden className="font-display text-7xl leading-none text-gold block h-10">“</span>
              <blockquote className="font-display text-plum text-3xl md:text-4xl leading-snug">{first.text}</blockquote>
              <figcaption className="mt-8 flex items-center gap-4"><span className="w-10 h-px bg-gold" /><span className="text-ink">{first.name}</span><span className="eyebrow !text-[0.62rem] text-taupe">{first.event}</span></figcaption>
            </figure>
          </Reveal>
          <div className="lg:col-span-5 divide-y divide-sand border-t border-sand lg:border-t-0">
            {rest.slice(0, 5).map((t, i) => (
              <Reveal key={t.id} delay={i * 0.08}>
                <figure data-testid={`testimonial-${t.id}`} className="py-7 first:lg:pt-0">
                  <blockquote className="text-ink/80 leading-relaxed">“{t.text}”</blockquote>
                  <figcaption className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1"><span className="text-plum">{t.name}</span><span className="eyebrow !text-[0.62rem] text-taupe">{t.event}</span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
