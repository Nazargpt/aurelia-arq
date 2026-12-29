import { T } from "./texts";

// Aurelia mark: an open "A" with a dot, drawn in the current text colour.
export const Monogram = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true">
    <polygon points="32,6 7,56 11.6,56 32,14.6 52.4,56 57,56" /><circle cx="32" cy="40.5" r="5.6" />
  </svg>
);

export const Wordmark = ({ light = false, gold = false }) => (
  <span data-testid="brand-wordmark" className={`flex items-center gap-3 transition-colors duration-500 ${gold ? "text-[#C8A46A]" : light ? "text-champagne" : "text-plum"}`}>
    <Monogram className="w-9 h-9" />
    <span className="leading-none">
      <span className="font-display block text-xl !tracking-[0.22em]"><T k="marca.nombre" /></span>
      <span className={`eyebrow block mt-1 !text-[0.56rem] !tracking-[0.2em] ${gold ? "text-[#C8A46A]/80" : light ? "text-champagne/80" : "text-taupe"}`}><T k="marca.bajada" /></span>
    </span>
  </span>
);
