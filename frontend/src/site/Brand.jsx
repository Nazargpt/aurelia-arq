export const Monogram = ({ className = "w-10 h-10", fill = "#4A1E24", ink = "#E6D9C6" }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="32" fill={fill} />
    <text x="32" y="40" textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="22" fontWeight="500" letterSpacing="1" fill={ink}>G&amp;J</text>
  </svg>
);

export const Wordmark = ({ light = false }) => (
  <span className="flex items-center gap-3">
    <Monogram className="w-9 h-9" />
    <span className="leading-none">
      <span className={`font-display block text-lg ${light ? "text-ivory" : "text-plum"}`}>Guada & Juli</span>
      <span className={`eyebrow block mt-1 !text-[0.6rem] ${light ? "text-sand" : "text-taupe"}`}>Estudio de eventos</span>
    </span>
  </span>
);
