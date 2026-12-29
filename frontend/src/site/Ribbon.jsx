import Marquee from "react-fast-marquee";
import { toLines, useT } from "./texts";

export const Ribbon = () => {
  const words = toLines(useT()("cinta.palabras"));
  if (words.length === 0) return null;
  return (
  <section data-testid="marquee" className="pal-ribbon bg-plum text-champagne py-6 md:py-8">
    <Marquee speed={28} autoFill gradient={false}>
      {words.map((w) => (
        <span key={w} className="flex items-center font-display text-2xl md:text-4xl px-8">
          {w}<span className="ml-16 text-gold not-italic text-base">✦</span>
        </span>
      ))}
    </Marquee>
  </section>
  );
};
