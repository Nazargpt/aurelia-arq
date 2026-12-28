import { useCallback } from "react";
import { useContent } from "./live";
import { REFERENCE } from "./Gallery";
import { usePhotos } from "./photos";

// Turns stored moodboard keys into the site's own items ({ key, type, name, img }); unknown keys are skipped.
// `all` also resolves the site's own items the owners removed (the panel shows old requests in full).
export const useCatalog = (all = false) => {
  const photos = usePhotos();
  const content = useContent();
  const EVENTS = all ? content.allEvents : content.events;
  const STYLES = all ? content.allStyles : content.styles;
  return useCallback((keys) => {
    const catalog = [
      ...STYLES.map((s) => ({ key: `estilo-${s.id}`, type: "Estilo", name: s.name, img: s.img })),
      ...EVENTS.map((e) => ({ key: `evento-${e.id}`, type: "Evento", name: e.name, img: e.img })),
      ...[...REFERENCE, ...photos].map((g) => ({ key: g.key, type: "Foto", name: g.title, img: g.img })),
    ];
    return keys.map((k) => catalog.find((c) => c.key === k)).filter(Boolean);
  }, [photos, EVENTS, STYLES]);
};
