import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { Media } from "./media";
import { T } from "./texts";

// Photos of a service: its card image (when it has one) followed by the sheet's own photos.
const photosOf = (s) => [
  ...(s.img ? [{ slot: `servicio-${s.id}`, src: s.img }] : []),
  ...s.more.map((src, i) => ({ slot: `servicio-${s.id}-${i + 1}`, src })),
];

export const ServiceDetail = ({ service: s, onClose, onPick }) => {
  const images = photosOf(s);
  const [idx, setIdx] = useState(0);
  const shown = images[idx];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="service-detail" data-lenis-prevent className={`w-[calc(100%-1.5rem)] max-h-[92vh] overflow-y-auto p-0 gap-0 bg-ivory border-sand rounded-3xl sm:rounded-3xl grid ${shown ? "max-w-5xl md:grid-cols-2" : "max-w-xl"}`}>
        {shown && (
          <div className="p-3 md:p-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
              <Media key={shown.slot} testid="service-detail-image" slot={shown.slot} src={shown.src} alt={`${s.title} — imagen ${idx + 1}`} lazy={false} className="w-full h-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                {images.map((im, i) => (
                  <button key={im.slot} data-testid={`service-detail-thumb-${i}`} onClick={() => setIdx(i)} aria-label={`Ver imagen ${i + 1}`} className={`aspect-square overflow-hidden rounded-xl border-2 transition-colors ${idx === i ? "border-plum" : "border-transparent"}`}>
                    <Media slot={im.slot} src={im.src} expand={false} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className={`p-6 md:p-10 ${shown ? "md:pl-6" : ""}`}>
          <p className="eyebrow text-taupe mb-3"><T k="servicios.ficha.rotulo" /> · {s.n}</p>
          <DialogTitle className="font-display text-2xl md:text-4xl text-plum leading-tight">{s.title}</DialogTitle>
          <DialogDescription className="text-ink/75 mt-3 text-base">{s.text}</DialogDescription>
          {s.includes.length > 0 && (
            <div className="mt-7">
              <p className="eyebrow text-taupe mb-3"><T k="servicios.ficha.incluye" /></p>
              <ul data-testid="service-detail-includes" className="space-y-2 text-sm text-ink/85">{s.includes.map((x) => <li key={x} className="flex gap-3"><span className="text-gold">—</span>{x}</li>)}</ul>
            </div>
          )}
          <button data-testid="service-detail-pick" onClick={onPick} className="mt-9 w-full sm:w-auto eyebrow bg-plum text-ivory px-8 py-4 rounded-full hover:bg-ocean transition-colors duration-300"><T k="servicios.ficha.boton" /></button>
          <p className="text-xs text-taupe mt-4">{!s.custom && <><T k="servicios.ficha.notaia" /> </>}<T k="servicios.ficha.nota" /></p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
