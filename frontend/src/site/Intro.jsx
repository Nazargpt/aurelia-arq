import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, RotateCcw } from "lucide-react";
import { scrollToId } from "./motion";
import { Media, useMedia } from "./media";
import { T } from "./texts";

// Opening piece: architectural lines, points and figures are drawn, then travel and turn until they build "AURELIA".
const GOLD = "#C8A46A";
const ease = [0.22, 1, 0.36, 1];
const T_DRAW = 0.2; // figures are drawn
const T_BUILD = 2.5; // figures travel into the letters
const T_WORD = 4.5; // the lettering takes over
const SWEEP = 0.9; // the light sweep starts this long after the lettering

// Each letter as plain strokes: [letter, centre x, path].
const A = (x) => [`M${x} 230 L${x + 65} 70`, `M${x + 65} 70 L${x + 130} 230`];
const STROKES = [
  ...A(130).map((d) => [0, 195, d]),
  [1, 365, "M310 70 L310 175"], [1, 365, "M310 175 A55 55 0 0 0 420 175"], [1, 365, "M420 175 L420 70"],
  [2, 520, "M470 70 L470 230"], [2, 520, "M470 70 L525 70 A40 40 0 0 1 525 150 L470 150"], [2, 520, "M515 150 L570 230"],
  [3, 665, "M620 70 L620 230"], [3, 665, "M620 70 L710 70"], [3, 665, "M620 150 L695 150"], [3, 665, "M620 230 L710 230"],
  [4, 800, "M760 70 L760 230"], [4, 800, "M760 230 L840 230"],
  [5, 890, "M890 70 L890 230"],
  ...A(940).map((d) => [6, 1005, d]),
];
// The dot of each "A" starts as a large construction circle.
const DOTS = [{ from: [330, 150, 96], to: [130, 192, 9], letter: 0 }, { from: [905, 160, 64], to: [1070, 192, 9], letter: 6 }];
// The stroke letters are stretched to sit on the final lettering (same baseline, its width and cap height).
const FIT = "translate(600 230) scale(1.16 0.8) translate(-600 -230)";
const GUIDES = ["M40 230 L1160 230", "M40 102 L1160 102", "M600 20 L600 280", "M120 280 L420 20", "M1080 280 L780 20"];
const LABELS = [[62, 94, "+1.60"], [62, 246, "±0.00"], [612, 34, "EJE"], [1010, 262, "R 55"], [250, 44, "45°"]];

// Stable pseudo-random value in [0, 1) for a stroke.
const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const Stroke = ({ i, letter, cx, d, still }) => {
  const from = { x: 90 + rnd(i, 1) * 1020 - cx, y: (rnd(i, 2) - 0.5) * 170, rotate: (rnd(i, 3) - 0.5) * 260, scale: 0.7 + rnd(i, 4) * 1.1 };
  const move = { delay: T_BUILD + letter * 0.11, duration: 1.5, ease };
  return (
    <motion.path
      d={d} fill="none" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
      initial={still ? false : { pathLength: 0, opacity: 0, ...from }}
      animate={{ pathLength: 1, x: 0, y: 0, rotate: 0, scale: 1, opacity: still ? 0 : [0, 1, 1, 0] }}
      transition={{ pathLength: { delay: T_DRAW + rnd(i, 5) * 0.9, duration: 1.3, ease: "easeInOut" }, x: move, y: move, rotate: move, scale: move, opacity: { duration: T_WORD + 0.9, times: [0, 0.06, 0.86, 1] } }}
    />
  );
};

const Dot = ({ from, to, letter, still }) => (
  <motion.circle
    stroke={GOLD} strokeWidth="2" fill={GOLD} vectorEffect="non-scaling-stroke"
    initial={still ? false : { cx: from[0], cy: from[1], r: from[2], fillOpacity: 0, pathLength: 0, opacity: 1 }}
    animate={{ cx: to[0], cy: to[1], r: to[2], fillOpacity: 1, pathLength: 1, opacity: still ? 0 : [1, 1, 0] }}
    transition={{ default: { delay: T_BUILD + letter * 0.11, duration: 1.5, ease }, pathLength: { delay: T_DRAW, duration: 1.6, ease: "easeInOut" }, opacity: { duration: T_WORD + 0.9, times: [0, 0.86, 1] } }}
  />
);

// Figures that only belong to the drawing phase and dissolve while the word is built.
const Figure = ({ children, delay, still }) => still ? null : (
  <motion.g fill="none" stroke={GOLD} strokeWidth="1" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.55, 0.55, 0] }} transition={{ delay, duration: T_BUILD + 1.4 - delay, times: [0, 0.2, 0.7, 1] }}>{children}</motion.g>
);

// `still` skips the construction; `word` is when the lettering appears (null: already there).
const Scene = ({ still, word }) => (
  <svg viewBox="0 0 1200 300" className="w-full h-auto overflow-visible" role="img" aria-label="Aurelia">
    <defs>
      <pattern id="intro-grid" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="1.1" fill={GOLD} /></pattern>
      <filter id="intro-glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      {/* The band moves through its `x` attribute: transforms inside a clipPath are not reliable on every phone browser. */}
      <clipPath id="intro-sweep"><motion.rect y="0" width="150" height="300" initial={{ attrX: -200 }} animate={{ attrX: 1300 }} transition={{ delay: (word ?? 0) + SWEEP, duration: 1.5, ease: "easeInOut" }} transform="skewX(-20)" /></clipPath>
    </defs>

    <motion.rect x="-200" y="-200" width="1600" height="700" fill="url(#intro-grid)" initial={still ? false : { opacity: 0 }} animate={{ opacity: still ? 0.14 : [0, 0.5, 0.14] }} transition={{ duration: T_WORD + 0.8, times: [0, 0.2, 1] }} />

    {GUIDES.map((d, i) => (
      <motion.path key={d} d={d} stroke={GOLD} strokeWidth="1" strokeDasharray={i > 1 ? "2 8" : undefined} fill="none" vectorEffect="non-scaling-stroke"
        initial={still ? false : { pathLength: 0, opacity: 0.6 }} animate={{ pathLength: 1, opacity: i < 2 ? 0.28 : 0 }}
        transition={{ pathLength: { delay: i * 0.12, duration: 1.4, ease: "easeInOut" }, opacity: { delay: T_WORD, duration: 1.2 } }} />
    ))}

    <Figure delay={0.5} still={still}>
      <motion.rect x="525" y="75" width="150" height="150" animate={{ rotate: 135 }} transition={{ duration: T_BUILD + 1.4, ease: "linear" }} />
      <motion.polygon points="1000,40 1090,150 910,150" animate={{ rotate: -60 }} transition={{ duration: T_BUILD + 1.4, ease: "linear" }} />
      <path d="M120 250 A120 120 0 0 1 240 130" /><path d="M120 250 L240 250 M120 250 L120 130" strokeDasharray="3 6" />
      <circle cx="760" cy="200" r="46" strokeDasharray="3 6" /><path d="M714 200 L806 200 M760 154 L760 246" />
      <path d="M430 40 L470 40 M430 34 L430 46 M470 34 L470 46" /><path d="M1100 215 L1160 215 M1100 209 L1100 221 M1160 209 L1160 221" />
    </Figure>
    <Figure delay={0.9} still={still}>
      {LABELS.map(([x, y, t]) => <text key={t} x={x} y={y} fill={GOLD} stroke="none" fontSize="11" letterSpacing="2" fontFamily="'Cormorant Garamond', serif">{t}</text>)}
      {[[240, 130], [120, 250], [600, 150], [1000, 40], [760, 200], [330, 150], [905, 160]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={GOLD} stroke="none" />)}
    </Figure>

    <g filter="url(#intro-glow)">
      <g transform={FIT}>{STROKES.map(([letter, cx, d], i) => <Stroke key={d} i={i} letter={letter} cx={cx} d={d} still={still} />)}</g>
      {DOTS.map((dot) => <Dot key={dot.letter} {...dot} still={still} />)}
    </g>

    <motion.text data-testid="intro-wordmark" x="600" y="230" textAnchor="middle" fill={GOLD} fontSize="200" fontWeight="300" fontFamily="'Cormorant Garamond', serif"
      initial={word === null ? false : { opacity: 0, filter: "blur(14px)", letterSpacing: "0.1em" }} animate={{ opacity: 1, filter: "blur(0px)", letterSpacing: "0.07em" }} transition={{ delay: word ?? 0, duration: 1.3, ease }}>AURELIA</motion.text>
    {/* Light sweep: only visible while the band crosses, so it can never show the name before its moment. */}
    <motion.text x="600" y="230" textAnchor="middle" fill="#FFF6E2" fontSize="200" fontWeight="300" letterSpacing="0.07em" fontFamily="'Cormorant Garamond', serif" clipPath="url(#intro-sweep)" aria-hidden="true"
      initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: (word ?? 0) + SWEEP, duration: 1.5, times: [0, 0.04, 0.96, 1] }}>AURELIA</motion.text>
  </svg>
);

export const Intro = () => {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  // Optional background the owners upload from the panel (image or video), kept dim under the drawing.
  const background = useMedia().presentacion;
  // The whole piece plays every time the home page is opened.
  const still = reduced;
  const word = reduced ? null : T_WORD;
  const after = (delay) => ({ initial: reduced ? false : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: (word ?? 0) + (reduced ? 0 : delay), duration: 0.9, ease } });
  return (
    <section id="presentacion" data-testid="intro-section" data-mode={reduced ? "still" : "full"} className="relative overflow-hidden bg-[#2B1013] text-champagne min-h-[100svh] flex flex-col items-center justify-center px-5 sm:px-10 pt-24 pb-28">
      {background && <><Media slot="presentacion" testid="intro-background" expand={false} lazy={false} className="absolute inset-0 w-full h-full object-cover" /><span className="absolute inset-0 bg-[#2B1013]/75" /></>}
      {!reduced && [...Array(14)].map((_, i) => (
        <motion.span key={`${run}-${i}`} aria-hidden className="absolute w-1 h-1 rounded-full bg-[#C8A46A]" style={{ left: `${6 + rnd(i, 6) * 88}%`, bottom: `${rnd(i, 7) * 30}%` }}
          initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 0.7, 0], y: -220 - rnd(i, 8) * 260 }} transition={{ delay: rnd(i, 9) * 6, duration: 7 + rnd(i, 10) * 5, repeat: Infinity, ease: "easeOut" }} />
      ))}
      <div key={run} className="relative w-full max-w-[1200px] flex flex-col items-center">
        <Scene still={still} word={word} />
        <motion.span {...after(0.7)} className="block w-16 h-px bg-[#C8A46A] mt-8 md:mt-12" />
        <motion.p data-testid="intro-tagline" {...after(0.9)} className="eyebrow !tracking-[0.42em] text-[0.7rem] md:text-sm text-[#C8A46A] mt-6 text-center"><T k="marca.bajada" /></motion.p>
      </div>
      <motion.button key={`go-${run}`} data-testid="intro-scroll-btn" onClick={() => scrollToId("inicio")} {...after(1.4)} className="absolute bottom-8 left-1/2 -translate-x-1/2 eyebrow !text-[0.62rem] text-champagne/80 hover:text-champagne flex flex-col items-center gap-2 transition-colors">
        <T k="intro.boton" /> <ChevronDown size={16} className="animate-bounce" />
      </motion.button>
      {!reduced && <button data-testid="intro-replay-btn" onClick={() => setRun((n) => n + 1)} aria-label="Repetir la presentación" title="Repetir la presentación" className="absolute bottom-8 left-5 sm:left-10 p-2.5 rounded-full border border-champagne/30 text-champagne/70 hover:text-champagne hover:border-champagne transition-colors"><RotateCcw size={14} /></button>}
    </section>
  );
};
