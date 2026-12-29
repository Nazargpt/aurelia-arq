import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { Volume2, X } from "lucide-react";
import { EVENTS, GALLERY, IMG, OWNERS, SERVICES, STYLES } from "./content";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EVT = "media-change";
let cache = null;
let request = null;

const load = () => {
  request = request || axios.get(`${API}/media`).then((res) => {
    cache = Object.fromEntries((Array.isArray(res.data) ? res.data : []).map((m) => [m.slot, { kind: m.kind, url: `${API}/media/${m.id}/file` }]));
    return cache;
  }).catch(() => { request = null; return {}; });
  return request;
};

export const refreshMedia = () => { request = null; load().then(() => window.dispatchEvent(new Event(EVT))); };

// Replacements uploaded from the panel, by slot: { [slot]: { kind: "image" | "video", url } }.
export const useMedia = () => {
  const [media, setMedia] = useState(cache || {});
  useEffect(() => {
    let alive = true;
    const sync = () => load().then((m) => alive && setMedia(m));
    sync();
    window.addEventListener(EVT, sync);
    return () => { alive = false; window.removeEventListener(EVT, sync); };
  }, []);
  return media;
};

// Full-screen player with sound and controls for a video uploaded from the panel.
const VideoLightbox = ({ url, label, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    window.__lenis?.stop();
    return () => { window.removeEventListener("keydown", onKey); window.__lenis?.start(); };
  }, [onClose]);
  return createPortal(
    <div data-testid="video-lightbox" role="dialog" aria-modal="true" aria-label={label || "Video"} onClick={onClose} className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 sm:p-10">
      <button data-testid="video-lightbox-close" autoFocus onClick={onClose} aria-label="Cerrar video" className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30 transition-colors"><X size={20} /></button>
      <video data-testid="video-lightbox-player" src={url} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} className="max-w-full max-h-full rounded-xl bg-black" />
    </div>,
    document.body,
  );
};

// Shows the slot's replacement (image or silent looping video) or the original image.
// Videos get a button to watch them large and with sound; `expand={false}` hides it (thumbnails).
export const Media = ({ slot, src, alt = "", className = "", testid, lazy = true, expand = true, expandClassName = "right-3 bottom-3" }) => {
  const item = useMedia()[slot];
  const [open, setOpen] = useState(false);
  if (item?.kind === "video") {
    return (
      <>
        <video data-testid={testid} key={item.url} src={item.url} aria-label={alt} autoPlay muted loop playsInline preload="metadata" className={className} />
        {expand && (
          <button type="button" data-testid={`media-expand-${slot}`} onClick={(e) => { e.stopPropagation(); setOpen(true); }} aria-label="Ver el video en grande y con sonido" className={`absolute ${expandClassName} z-20 inline-flex items-center gap-2 eyebrow !text-[0.6rem] bg-black/60 backdrop-blur-md text-white px-3 py-2 rounded-full hover:bg-black/85 transition-colors`}>
            <Volume2 size={13} /> Ver con sonido
          </button>
        )}
        {open && <VideoLightbox url={item.url} label={alt} onClose={() => setOpen(false)} />}
      </>
    );
  }
  return <img data-testid={testid} src={item?.url || src} alt={alt} loading={lazy ? "lazy" : undefined} className={className} />;
};

// Every replaceable place of the site, grouped by section (used by the panel).
export const MEDIA_SLOTS = [
  { section: "Presentación (opcional)", slots: [{ slot: "presentacion", label: "Fondo detrás de la animación" }] },
  { section: "Portada", slots: [{ slot: "portada", label: "Imagen o video principal", src: IMG.hero }] },
  { section: "Tipos de evento", slots: EVENTS.map((e) => ({ slot: `evento-${e.id}`, label: e.name, src: e.img })) },
  { section: "Servicios", slots: SERVICES.map((s) => ({ slot: `servicio-${s.id}`, label: s.title, src: s.img })) },
  { section: "Servicios · fotos de la ficha", slots: SERVICES.flatMap((s) => s.more.map((src, i) => ({ slot: `servicio-${s.id}-${i + 1}`, label: `${s.title} · detalle ${i + 1}`, src }))) },
  { section: "Catálogo de estilos", slots: STYLES.flatMap((s) => [s.img, ...s.more].map((src, i) => ({ slot: `estilo-${s.id}-${i}`, label: `${s.name} · ${i === 0 ? "principal" : `detalle ${i}`}`, src }))) },
  { section: "Atmósferas (galería de referencia)", slots: GALLERY.map((g, i) => ({ slot: `galeria-${i}`, label: g.title, src: g.img })) },
  { section: "Estudio (opcional)", slots: Object.values(OWNERS).map((o) => ({ slot: `estudio-${o.key}`, label: `Retrato de ${o.short}` })) },
  { section: "Presupuesto (opcional)", slots: [{ slot: "presupuesto", label: "Imagen junto al formulario" }] },
  { section: "Cobertura", slots: [{ slot: "cobertura", label: "Imagen o video lateral", src: IMG.outdoor }] },
];
