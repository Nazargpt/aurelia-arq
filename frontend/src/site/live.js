import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { EVENTS, PALETTES, SERVICES, STYLES, combo } from "./content";
import { useTexts } from "./texts";
import { useMedia } from "./media";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
// Small cached list loaded from a public endpoint, refreshed when the panel changes it.
const makeStore = (path, evt) => {
  let cache = null;
  let request = null;
  const load = () => {
    request = request || axios.get(`${API}/${path}`).then((res) => {
      cache = Array.isArray(res.data) ? res.data : [];
      return cache;
    }).catch(() => { request = null; return []; });
    return request;
  };
  const refresh = () => { request = null; load().then(() => window.dispatchEvent(new Event(evt))); };
  const useList = () => {
    const [list, setList] = useState(cache || []);
    useEffect(() => {
      let alive = true;
      const sync = () => load().then((p) => alive && setList(p));
      sync();
      window.addEventListener(evt, sync);
      return () => { alive = false; window.removeEventListener(evt, sync); };
    }, []);
    return list;
  };
  return [useList, refresh];
};

const [useSavedPalettes, refreshPalettesList] = makeStore("palettes", "palettes-change");
const [useSavedStyles, refreshStylesList] = makeStore("styles", "styles-change");
export const refreshPalettes = refreshPalettesList;
export const refreshStyles = refreshStylesList;
// Styles the owners added from the panel (as saved, with or without photos).
export const useCustomStyles = useSavedStyles;

const lines = (value) => value && [...new Set(value.split("\n").map((x) => x.trim()).filter(Boolean))];

// Palettes offered to clients: the site's own (with the owners' changes) followed by the ones they added.
// Each item carries `edited` (a default changed from the panel) or `custom` (added from the panel).
export const usePalettes = () => {
  const saved = useSavedPalettes();
  return useMemo(() => {
    const make = (p) => combo(p.id, p.name, p.colors, undefined, p.mood || "");
    const byId = Object.fromEntries(saved.map((p) => [p.id, p]));
    const own = PALETTES.map((d) => (byId[d.id] ? { ...make(byId[d.id]), edited: true } : d));
    const added = saved.filter((p) => !PALETTES.some((d) => d.id === p.id)).map((p) => ({ ...make(p), custom: true }));
    return [...own, ...added];
  }, [saved]);
};

// Event types, services and styles with the names and texts the owners set from the panel, plus the styles
// they added (shown once they have a main photo). `cat` keeps the original event name, which is what real
// photos are filed under.
export const useContent = () => {
  const t = useTexts();
  const media = useMedia();
  const added = useSavedStyles();
  const palettes = usePalettes();
  return useMemo(() => {
    const photo = (id, i) => (media[`estilo-${id}-${i}`]?.kind === "image" ? media[`estilo-${id}-${i}`].url : null);
    const custom = added.filter((s) => photo(s.id, 0)).map((s) => ({
      ...s, custom: true, img: photo(s.id, 0), more: [1, 2].map((i) => photo(s.id, i)).filter(Boolean),
      swatches: palettes.find((p) => p.id === s.palettes[0])?.colors ?? [],
    }));
    return {
      events: EVENTS.map((e) => ({ ...e, cat: e.name, name: t[`evento.${e.id}.nombre`] ?? e.name, text: t[`evento.${e.id}.texto`] ?? e.text, ideas: lines(t[`evento.${e.id}.ideas`]) ?? e.ideas })),
      services: SERVICES.map((s) => ({ ...s, title: t[`servicio.${s.id}.nombre`] ?? s.title, text: t[`servicio.${s.id}.texto`] ?? s.text })),
      // `estilo.<id>.paletas` holds the palette ids the owners recommend for a style, comma separated.
      styles: [...STYLES.map((s) => ({
        ...s, name: t[`estilo.${s.id}.nombre`] ?? s.name, mood: t[`estilo.${s.id}.texto`] ?? s.mood, palettes: t[`estilo.${s.id}.paletas`]?.split(",") ?? s.palettes,
        furniture: lines(t[`estilo.${s.id}.mobiliario`]) ?? s.furniture, items: lines(t[`estilo.${s.id}.detalles`]) ?? s.items,
      })), ...custom],
    };
  }, [t, media, added, palettes]);
};
