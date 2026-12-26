export const Monogram = ({ className = "w-10 h-10", stroke = "#C5A059", fill = "#3E1E28", ink = "#FAF8F5" }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="14" fill={fill} />
    <path d="M16 52V30a16 16 0 0 1 32 0v22" fill="none" stroke={stroke} strokeWidth="1.5" />
    <line x1="12" y1="52" x2="52" y2="52" stroke={stroke} strokeWidth="1.5" />
    <text x="32" y="44" textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="18" fontWeight="500" letterSpacing="1" fill={ink}>G&amp;J</text>
  </svg>
);

export const Wordmark = ({ light = false }) => (
  <span className="flex items-center gap-3">
    <Monogram className="w-9 h-9" />
    <span className="leading-none">
      <span className={`font-display block text-lg tracking-[0.32em] uppercase ${light ? "text-ivory" : "text-plum"}`}>Guada & Juli</span>
      <span className={`eyebrow block mt-1 !text-[0.6rem] ${light ? "text-sand" : "text-taupe"}`}>Estudio de eventos</span>
    </span>
  </span>
);
