import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { EVENTS, PALETTES, SERVICES, STYLES, combo } from "./content";
import { useTexts } from "./texts";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EVT = "palettes-change";
let cache = null;
let request = null;

// Event types, services and styles with the names the owners set from the panel.
// `cat` keeps the original event name, which is what real photos are filed under.
export const useContent = () => {
  const t = useTexts();
  return useMemo(() => ({
    events: EVENTS.map((e) => ({ ...e, cat: e.name, name: t[`evento.${e.id}.nombre`] ?? e.name, text: t[`evento.${e.id}.texto`] ?? e.text })),
    services: SERVICES.map((s) => ({ ...s, title: t[`servicio.${s.id}.nombre`] ?? s.title, text: t[`servicio.${s.id}.texto`] ?? s.text })),
    // `estilo.<id>.paletas` holds the palette ids the owners recommend for a style, comma separated.
    styles: STYLES.map((s) => ({ ...s, name: t[`estilo.${s.id}.nombre`] ?? s.name, mood: t[`estilo.${s.id}.texto`] ?? s.mood, palettes: t[`estilo.${s.id}.paletas`]?.split(",") ?? s.palettes,
      furniture: lines(t[`estilo.${s.id}.mobiliario`]) ?? s.furniture, items: lines(t[`estilo.${s.id}.detalles`]) ?? s.items })),
  }), [t]);
};

const lines = (value) => value && [...new Set(value.split("\n").map((x) => x.trim()).filter(Boolean))];

const load = () => {
  request = request || axios.get(`${API}/palettes`).then((res) => {
    cache = Array.isArray(res.data) ? res.data : [];
    return cache;
  }).catch(() => { request = null; return []; });
  return request;
};

export const refreshPalettes = () => { request = null; load().then(() => window.dispatchEvent(new Event(EVT))); };

// Palettes offered to clients: the site's own (with the owners' changes) followed by the ones they added.
// Each item carries `edited` (a default changed from the panel) or `custom` (added from the panel).
export const usePalettes = () => {
  const [saved, setSaved] = useState(cache || []);
  useEffect(() => {
    let alive = true;
    const sync = () => load().then((p) => alive && setSaved(p));
    sync();
    window.addEventListener(EVT, sync);
    return () => { alive = false; window.removeEventListener(EVT, sync); };
  }, []);
  return useMemo(() => {
    const make = (p) => combo(p.id, p.name, p.colors, undefined, p.mood || "");
    const byId = Object.fromEntries(saved.map((p) => [p.id, p]));
    const own = PALETTES.map((d) => (byId[d.id] ? { ...make(byId[d.id]), edited: true } : d));
    const added = saved.filter((p) => !PALETTES.some((d) => d.id === p.id)).map((p) => ({ ...make(p), custom: true }));
    return [...own, ...added];
  }, [saved]);
};
