import { useEffect, useState } from "react";
import axios from "axios";
import { EVENTS, GALLERY, IMG, SERVICES, STYLES } from "./content";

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

// Shows the slot's replacement (image or silent looping video) or the original image.
export const Media = ({ slot, src, alt = "", className = "", testid, lazy = true }) => {
  const item = useMedia()[slot];
  if (item?.kind === "video") {
    return <video data-testid={testid} key={item.url} src={item.url} aria-label={alt} autoPlay muted loop playsInline preload="metadata" className={className} />;
  }
  return <img data-testid={testid} src={item?.url || src} alt={alt} loading={lazy ? "lazy" : undefined} className={className} />;
};

// Every replaceable place of the site, grouped by section (used by the panel).
export const MEDIA_SLOTS = [
  { section: "Portada", slots: [{ slot: "portada", label: "Imagen o video principal", src: IMG.hero }] },
  { section: "Tipos de evento", slots: EVENTS.map((e) => ({ slot: `evento-${e.id}`, label: e.name, src: e.img })) },
  { section: "Servicios", slots: SERVICES.filter((s) => s.img).map((s) => ({ slot: `servicio-${s.id}`, label: s.title, src: s.img })) },
  { section: "Catálogo de estilos", slots: STYLES.flatMap((s) => [s.img, ...s.more].map((src, i) => ({ slot: `estilo-${s.id}-${i}`, label: `${s.name} · ${i === 0 ? "principal" : `detalle ${i}`}`, src }))) },
  { section: "Atmósferas (galería de referencia)", slots: GALLERY.map((g, i) => ({ slot: `galeria-${i}`, label: g.title, src: g.img })) },
  { section: "Cobertura", slots: [{ slot: "cobertura", label: "Imagen o video lateral", src: IMG.outdoor }] },
];
