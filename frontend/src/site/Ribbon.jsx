import Marquee from "react-fast-marquee";
import { MARQUEE } from "./content";

export const Ribbon = () => (
  <section data-testid="marquee" className="bg-plum text-champagne py-6 md:py-8 border-y border-gold/30">
    <Marquee speed={28} autoFill gradient={false}>
      {MARQUEE.map((w) => (
        <span key={w} className="flex items-center font-display italic font-light text-2xl md:text-4xl tracking-[0.06em] px-8">
          {w}<span className="ml-16 text-gold not-italic text-base">✦</span>
        </span>
      ))}
    </Marquee>
  </section>
);
