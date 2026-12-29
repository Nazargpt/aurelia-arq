import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { useContent, usePalettes } from "./live";
import { Media } from "./media";
import { HeartButton } from "./favorites";
import { T } from "./texts";

const Block = ({ label, children }) => (
  <div className="mt-7"><p className="eyebrow text-taupe mb-3">{label}</p>{children}</div>
);

export const StyleDetail = ({ style: s, onClose, onPick }) => {
  const images = [s.img, ...s.more];
  const [idx, setIdx] = useState(0);
  const palettes = usePalettes().filter((p) => s.palettes.includes(p.id));
  const events = useContent().events.filter((e) => s.para.includes(e.id));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="style-detail" data-lenis-prevent className="max-w-5xl w-[calc(100%-1.5rem)] max-h-[92vh] overflow-y-auto p-0 gap-0 bg-ivory border-sand rounded-3xl sm:rounded-3xl grid md:grid-cols-2">
        <div className="p-3 md:p-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
            <Media key={idx} testid="style-detail-image" slot={`estilo-${s.id}-${idx}`} src={images[idx]} alt={`${s.name} — imagen ${idx + 1}`} lazy={false} className="w-full h-full object-cover" />
            <HeartButton item={{ key: `estilo-${s.id}`, type: "Estilo", name: s.name, img: s.img }} className="absolute top-3 left-3" />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {images.map((src, i) => (
              <button key={src} data-testid={`style-detail-thumb-${i}`} onClick={() => setIdx(i)} aria-label={`Ver imagen ${i + 1}`} className={`aspect-square overflow-hidden rounded-xl border-2 transition-colors ${idx === i ? "border-plum" : "border-transparent"}`}>
                <Media slot={`estilo-${s.id}-${i}`} src={src} expand={false} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="p-6 md:p-10 md:pl-6">
          <p className="eyebrow text-taupe mb-3"><T k="catalogo.ficha.rotulo" /></p>
          <DialogTitle className="font-display text-2xl md:text-4xl text-plum leading-tight">{s.name}</DialogTitle>
          <DialogDescription className="text-ink/75 mt-3 text-base">{s.mood}</DialogDescription>
          <Block label={<T k="catalogo.ficha.mobiliario" />}>
            <ul data-testid="style-detail-furniture" className="space-y-2 text-sm text-ink/85">{s.furniture.map((x) => <li key={x} className="flex gap-3"><span className="text-gold">—</span>{x}</li>)}</ul>
          </Block>
          <Block label={<T k="catalogo.ficha.detalles" />}>
            <div className="flex flex-wrap gap-2">{s.items.map((x) => <span key={x} className="text-xs px-3 py-1.5 rounded-full border border-plum/25 text-ink/80">{x}</span>)}</div>
          </Block>
          <Block label={<T k="catalogo.ficha.paletas" />}>
            <div data-testid="style-detail-palettes" className="flex flex-wrap gap-4">
              {palettes.map((p) => (
                <span key={p.id} className="flex items-center gap-2 text-sm"><span className="w-8 h-8 rounded-full border border-sand" style={{ background: p.swatch }} />{p.name}</span>
              ))}
            </div>
          </Block>
          <Block label={<T k="catalogo.ficha.ideal" />}><p className="text-sm text-ink/80">{events.map((e) => e.name).join(" · ")}</p></Block>
          <button data-testid="style-detail-pick" onClick={onPick} className="mt-9 w-full sm:w-auto eyebrow bg-plum text-ivory px-8 py-4 rounded-full hover:bg-ocean transition-colors duration-300"><T k="catalogo.elegir" /></button>
          <p className="text-xs text-taupe mt-4">{!s.custom && <><T k="catalogo.ficha.notaia" /> </>}<T k="catalogo.ficha.nota" /></p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
