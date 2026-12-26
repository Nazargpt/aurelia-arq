import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Wordmark } from "../site/Brand";
import { EVENTS, OWNERS, STYLES } from "../site/content";
import { REFERENCE } from "../site/Gallery";
import { addMood } from "../site/moodboard";
import { usePhotos } from "../site/photos";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function SharedMoodboard() {
  const { id } = useParams();
  const photos = usePhotos();
  const [keys, setKeys] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    axios.get(`${API}/moodboards/${id}`).then((res) => setKeys(res.data?.keys ?? [])).catch(() => setMissing(true));
  }, [id]);

  const items = useMemo(() => {
    const catalog = [
      ...STYLES.map((s) => ({ key: `estilo-${s.id}`, type: "Estilo", name: s.name, img: s.img })),
      ...EVENTS.map((e) => ({ key: `evento-${e.id}`, type: "Evento", name: e.name, img: e.img })),
      ...[...REFERENCE, ...photos].map((g) => ({ key: g.key, type: "Foto", name: g.title, img: g.img })),
    ];
    return (keys || []).map((k) => catalog.find((c) => c.key === k)).filter(Boolean);
  }, [keys, photos]);

  const wa = (o) => `https://wa.me/${o.phone}?text=${encodeURIComponent([
    `¡Hola ${o.short}! Quiero pedir presupuesto con las ideas de este moodboard:`,
    ...items.map((x) => `• ${x.type}: ${x.name}`),
    window.location.href,
  ].join("\n"))}`;

  return (
    <main data-testid="shared-moodboard-page" className="min-h-screen bg-ivory blueprint">
      <header className="border-b border-sand bg-ivory/90 backdrop-blur-xl">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-10 h-[72px] flex items-center justify-between">
          <Link to="/" data-testid="shared-home-link" aria-label="Inicio"><Wordmark /></Link>
          <Link to="/" data-testid="shared-explore-link" className="link-line eyebrow text-plum">Ver el sitio</Link>
        </div>
      </header>
      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 py-16 md:py-24">
        <p className="eyebrow text-taupe mb-5">Moodboard compartido</p>
        <h1 data-testid="shared-title" className="font-display font-light uppercase tracking-[0.14em] text-4xl sm:text-5xl lg:text-6xl text-plum leading-[1.05] max-w-3xl">Ideas para nuestro evento</h1>
        {missing && <p data-testid="shared-missing" className="mt-10 text-ink/75">Este moodboard no existe o el link está incompleto.</p>}
        {!missing && keys === null && <p className="eyebrow text-taupe mt-10">Cargando…</p>}
        {!missing && keys !== null && (
          <>
            <p className="mt-6 text-ink/75 max-w-xl">Alguien guardó estas {items.length} ideas en Guada &amp; Juli y las compartió con vos. Las imágenes de estilos y eventos son propuestas de concepto creadas con IA.</p>
            <ul className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {items.map((x, i) => (
                <li key={x.key} data-testid={`shared-item-${x.key}`} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                  <div className="aspect-[3/4] overflow-hidden bg-sand"><img src={x.img} alt={x.name} loading="lazy" className="w-full h-full object-cover" /></div>
                  <p className="eyebrow !text-[0.62rem] text-taupe mt-4">{x.type}</p>
                  <p className="font-display text-xl sm:text-2xl text-plum leading-tight">{x.name}</p>
                </li>
              ))}
            </ul>
            <div className="mt-16 pt-10 border-t border-sand flex flex-wrap items-center gap-3">
              <button data-testid="shared-save" onClick={() => { addMood(items); toast.success("Ideas guardadas en tu moodboard"); }} className="eyebrow border border-plum/30 text-plum px-7 py-4 rounded-full hover:border-plum transition-colors duration-500">Guardar en mi moodboard</button>
              {Object.values(OWNERS).map((o) => (
                <a key={o.key} data-testid={`shared-send-${o.key}`} href={wa(o)} target="_blank" rel="noreferrer" className="eyebrow bg-plum text-ivory px-7 py-4 rounded-full hover:bg-ocean transition-colors duration-500">Pedir presupuesto a {o.short}</a>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
