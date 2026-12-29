import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { EVENTS, OWNERS, PALETTES, SERVICES, STYLES, combo } from "./content";
import { toLines, useTexts } from "./texts";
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
const [useSavedEvents, refreshEventsList] = makeStore("events", "events-change");
const [useSavedOrder, refreshOrderList] = makeStore("style-order", "style-order-change");
export const refreshStyles = refreshStylesList;
const [useSavedServices, refreshServicesList] = makeStore("services", "services-change");
export const refreshEvents = refreshEventsList;
export const refreshServices = refreshServicesList;
const [useSavedPackages, refreshPackagesList] = makeStore("packages", "packages-change");
export const refreshPackages = refreshPackagesList;
// Packages the owners put together from the panel (as saved).
export const useCustomPackages = useSavedPackages;
const [useSavedServiceOrder, refreshServiceOrderList] = makeStore("service-order", "service-order-change");
export const refreshServiceOrder = refreshServiceOrderList;
// Service ids in the order the owners chose (empty: the site's original order).
export const useServiceOrder = useSavedServiceOrder;
// Services the owners added from the panel (shown right away; the photo is optional).
export const useCustomServices = useSavedServices;
export const refreshStyleOrder = refreshOrderList;
// Event types the owners added from the panel (as saved, with or without photo).
export const useCustomEvents = useSavedEvents;
// Style ids in the order the owners chose (empty: the site's original order).
export const useStyleOrder = useSavedOrder;
// Styles the owners added from the panel (as saved, with or without photos).
export const useCustomStyles = useSavedStyles;

const lines = (value) => (value == null ? undefined : toLines(value));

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

// Sorts by the owners' order; anything they haven't placed keeps its place at the end.
const sortBy = (list, order) => {
  const pos = (id) => (order.includes(id) ? order.indexOf(id) : order.length);
  return [...list].sort((a, b) => pos(a.id) - pos(b.id));
};

// Event types, services and styles with the names and texts the owners set from the panel, plus the styles
// and event types they added (shown once they have a main photo), in the order they chose.
// `cat` is the name real photos are filed under.
export const useContent = () => {
  const t = useTexts();
  const media = useMedia();
  const added = useSavedStyles();
  const addedEvents = useSavedEvents();
  const addedServices = useSavedServices();
  const order = useStyleOrder();
  const serviceOrder = useSavedServiceOrder();
  const savedPackages = useSavedPackages();
  const palettes = usePalettes();
  return useMemo(() => {
    const image = (slot) => (media[slot]?.kind === "image" ? media[slot].url : null);
    const photo = (id, i) => image(`estilo-${id}-${i}`);
    const custom = added.filter((s) => photo(s.id, 0)).map((s) => ({
      ...s, custom: true, img: photo(s.id, 0), more: [1, 2].map((i) => photo(s.id, i)).filter(Boolean),
      swatches: palettes.find((p) => p.id === s.palettes[0])?.colors ?? [],
    }));
    const customEvents = addedEvents.filter((e) => image(`evento-${e.id}`)).map((e) => ({ ...e, custom: true, cat: e.name, img: image(`evento-${e.id}`) }));
    // A style also suits the event types that list it among their suggested styles.
    const suits = (s) => [...s.para, ...customEvents.filter((e) => e.styles.includes(s.id)).map((e) => e.id)];
    // `servicios.ocultos` holds the ids of the site's own services the owners removed, comma separated.
    const hidden = t["servicios.ocultos"]?.split(",") ?? [];
    const allServices = [
      ...SERVICES.map((s) => ({ ...s, title: t[`servicio.${s.id}.nombre`] ?? s.title, text: t[`servicio.${s.id}.texto`] ?? s.text, includes: lines(t[`servicio.${s.id}.incluye`]) ?? s.includes, hidden: hidden.includes(s.id),
        // A service that came without a card image gets one once the owners upload it (image or video).
        img: s.img ?? media[`servicio-${s.id}`]?.url })),
      ...addedServices.map((s) => ({ ...s, custom: true, img: image(`servicio-${s.id}`), more: [1, 2].map((i) => image(`servicio-${s.id}-${i}`)).filter(Boolean) })),
    ];
    // `eventos.ocultos` / `estilos.ocultos`: the site's own event types and styles the owners removed.
    const off = (key) => t[key]?.split(",") ?? [];
    const hiddenEvents = off("eventos.ocultos");
    const hiddenStyles = off("estilos.ocultos");
    const allEvents = [...EVENTS.map((e) => ({ ...e, cat: e.name, name: t[`evento.${e.id}.nombre`] ?? e.name, text: t[`evento.${e.id}.texto`] ?? e.text, ideas: lines(t[`evento.${e.id}.ideas`]) ?? e.ideas, hidden: hiddenEvents.includes(e.id) })), ...customEvents];
    const allStyles = sortBy([...STYLES.map((s) => ({
      ...s, name: t[`estilo.${s.id}.nombre`] ?? s.name, mood: t[`estilo.${s.id}.texto`] ?? s.mood, palettes: t[`estilo.${s.id}.paletas`]?.split(",") ?? s.palettes,
      furniture: lines(t[`estilo.${s.id}.mobiliario`]) ?? s.furniture, items: lines(t[`estilo.${s.id}.detalles`]) ?? s.items, hidden: hiddenStyles.includes(s.id),
    })), ...custom], order).map((s) => ({ ...s, para: suits(s) }));
    return {
      events: allEvents.filter((e) => !e.hidden),
      services: sortBy(allServices.filter((s) => !s.hidden), serviceOrder).map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0") })),
      // Packages keep only the services still offered; with fewer than two left they are not shown.
      packages: savedPackages.map((p) => ({ ...p, services: p.services.filter((id) => allServices.some((s) => s.id === id && !s.hidden)) })).filter((p) => p.services.length >= 2),
      // Everything, including the site's own items the owners removed (`hidden`): the panel needs them all.
      allServices,
      allEvents,
      allStyles,
      // `estilo.<id>.paletas` holds the palette ids the owners recommend for a style, comma separated.
      styles: allStyles.filter((x) => !x.hidden),
    };
  }, [t, media, added, addedEvents, addedServices, order, serviceOrder, savedPackages, palettes]);
};

const pretty = (digits) => { const m = digits.match(/^549(\d{2})(\d{4})(\d{4})$/); return m ? `${m[1]} ${m[2]}-${m[3]}` : `+${digits}`; };

// The two owners with the names and WhatsApp numbers set from the panel: { guada, juli }.
export const useOwners = () => {
  const t = useTexts();
  return useMemo(() => Object.fromEntries(Object.values(OWNERS).map((o) => {
    const phone = t[`estudio.${o.key}.whatsapp`];
    return [o.key, { ...o, name: t[`estudio.${o.key}.nombre`] ?? o.name, short: t[`estudio.${o.key}.apodo`] ?? o.short, phone: phone ?? o.phone, display: phone ? pretty(phone) : o.display }];
  })), [t]);
};
