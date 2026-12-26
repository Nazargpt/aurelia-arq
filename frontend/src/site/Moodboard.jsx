import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Heart, Link2, Loader2, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../components/ui/sheet";
import { OWNERS } from "./content";
import { clearMood, toggleMood, useMoodboard } from "./moodboard";

const waUrl = (owner, items) => {
  const lines = [
    `¡Hola ${owner.short}! Armé mi moodboard en la web y quiero pedir presupuesto con estas ideas:`,
    ...items.map((x) => `• ${x.type}: ${x.name}`),
  ];
  return `https://wa.me/${owner.phone}?text=${encodeURIComponent(lines.join("\n"))}`;
};

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Moodboard = () => {
  const items = useMoodboard();
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState(null);
  const [busy, setBusy] = useState(false);
  const keys = items.map((x) => x.key).join("|");
  const shared = link?.keys === keys ? link.url : "";

  const share = async () => {
    setBusy(true);
    try {
      const res = await axios.post(`${API}/moodboards`, { keys: items.map((x) => x.key) });
      const url = `${window.location.origin}/moodboard/${res.data.id}`;
      setLink({ keys, url });
      try { await navigator.clipboard.writeText(url); toast.success("Link copiado. Compartilo con quien quieras."); }
      catch { toast.success("Link listo para compartir."); }
    } catch { toast.error("No se pudo crear el link. Probá de nuevo."); }
    setBusy(false);
  };
  return (
    <>
      <button data-testid="moodboard-open" onClick={() => setOpen(true)} aria-label="Abrir mi moodboard" className="fixed z-40 bottom-5 right-5 inline-flex items-center gap-3 bg-plum text-ivory eyebrow pl-5 pr-4 py-3.5 rounded-full shadow-[0_18px_40px_-14px_rgba(62,30,40,0.6)] hover:bg-ocean transition-colors duration-500">
        <Heart size={15} fill={items.length ? "currentColor" : "none"} />
        <span className="hidden sm:inline">Mi moodboard</span>
        <span data-testid="moodboard-count" className="min-w-6 h-6 px-1.5 rounded-full bg-champagne text-plum flex items-center justify-center tracking-normal">{items.length}</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent data-testid="moodboard-panel" data-lenis-prevent className="w-full sm:max-w-md bg-ivory border-sand p-0 flex flex-col">
          <div className="p-6 pb-4 border-b border-sand">
            <p className="eyebrow text-taupe mb-2">Tus favoritos</p>
            <SheetTitle className="font-display font-light uppercase tracking-[0.16em] text-3xl text-plum">Mi moodboard</SheetTitle>
            <SheetDescription className="text-sm text-ink/70 mt-2">Guardá estilos, eventos y fotos con el corazón y enviánoslos juntos por WhatsApp.</SheetDescription>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <p data-testid="moodboard-empty" className="text-ink/70 text-sm">Todavía no guardaste nada. Tocá el corazón en las imágenes que te gusten.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-3">
                {items.map((x) => (
                  <li key={x.key} data-testid={`moodboard-item-${x.key}`} className="relative">
                    <div className="aspect-[4/5] overflow-hidden bg-sand"><img src={x.img} alt={x.name} className="w-full h-full object-cover" /></div>
                    <button data-testid={`moodboard-remove-${x.key}`} onClick={() => toggleMood(x)} aria-label={`Quitar ${x.name}`} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-ivory/90 text-plum flex items-center justify-center"><X size={14} /></button>
                    <p className="eyebrow !text-[0.6rem] text-taupe mt-2">{x.type}</p>
                    <p className="font-display text-lg text-plum leading-tight">{x.name}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {items.length > 0 && (
            <div className="p-6 border-t border-sand space-y-3">
              <p className="eyebrow text-taupe">Enviar por WhatsApp a</p>
              <div className="grid grid-cols-2 gap-3">
                {Object.values(OWNERS).map((o) => (
                  <a key={o.key} data-testid={`moodboard-send-${o.key}`} href={waUrl(o, items)} target="_blank" rel="noreferrer" className="eyebrow text-center bg-plum text-ivory px-4 py-4 rounded-full hover:bg-ocean transition-colors duration-500">{o.short}</a>
                ))}
              </div>
              <button data-testid="moodboard-share" onClick={share} disabled={busy} className="w-full eyebrow inline-flex items-center justify-center gap-2 border border-plum/30 text-plum px-4 py-4 rounded-full hover:border-plum transition-colors duration-500 disabled:opacity-60">
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />} Compartir con un link
              </button>
              {shared && <input data-testid="moodboard-share-link" readOnly value={shared} onFocus={(e) => e.target.select()} aria-label="Link para compartir" className="w-full bg-white border border-sand px-3 py-2.5 text-xs font-mono-x text-ink/80 outline-none" />}
              <button data-testid="moodboard-clear" onClick={clearMood} className="link-line eyebrow text-taupe">Vaciar moodboard</button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};
