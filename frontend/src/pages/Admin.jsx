import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import axios from "axios";
import { Show, UserButton, useAuth } from "@clerk/react";
import { Lock } from "lucide-react";
import { Wordmark } from "../site/Brand";
import { QuoteCard, STATUS } from "../admin/QuoteCard";
import { PhotoManager } from "../admin/PhotoManager";
import { MediaManager } from "../admin/MediaManager";
import { TextManager } from "../admin/TextManager";
import { PaletteManager } from "../admin/PaletteManager";
import { StyleManager } from "../admin/StyleManager";
import { EventManager } from "../admin/EventManager";
import { ServiceManager } from "../admin/ServiceManager";
import { PackageManager } from "../admin/PackageManager";
import { TestimonialManager } from "../admin/TestimonialManager";
import { Agenda } from "../admin/Agenda";
import { useCatalog } from "../site/catalog";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Shell = ({ children }) => (
  <div className="min-h-screen bg-ivory">
    <header className="border-b border-sand bg-ivory/90 backdrop-blur-xl sticky top-0 z-40">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between">
        <Link to="/" data-testid="admin-home-link"><Wordmark /></Link>
        <UserButton />
      </div>
    </header>
    <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">{children}</main>
  </div>
);

const NoAccess = () => (
  <div data-testid="admin-no-access" className="max-w-lg mx-auto text-center py-24">
    <Lock className="mx-auto text-gold mb-6" />
    <h1 className="font-display text-4xl text-plum">Acceso restringido</h1>
    <p className="mt-4 text-ink/75">Esta cuenta todavía no tiene permiso para ver el panel. El acceso se habilita solo para los emails de Guada y Juli.</p>
  </div>
);

const Dashboard = () => {
  const { getToken } = useAuth();
  const [role, setRole] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [filter, setFilter] = useState("todos");
  const [owner, setOwner] = useState("todas");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("pedidos");
  const resolve = useCatalog(true);

  const auth = useCallback(async () => ({ headers: { Authorization: `Bearer ${await getToken()}` } }), [getToken]);

  useEffect(() => {
    (async () => {
      try {
        const me = (await axios.get(`${API}/me`, await auth())).data;
        setRole(me?.role ?? "member");
        if (me?.role === "admin") {
          const res = await axios.get(`${API}/quotes`, await auth());
          setQuotes(Array.isArray(res.data) ? res.data : []);
        }
      } catch { setRole("member"); }
    })();
  }, [auth]);

  const update = async (id, changes) => {
    const res = await axios.patch(`${API}/quotes/${id}`, changes, await auth());
    setQuotes((all) => all.map((x) => (x.id === id ? res.data : x)));
  };

  const shown = useMemo(() => quotes.filter((x) =>
    (filter === "todos" || x.status === filter) &&
    (owner === "todas" || x.responsable === owner) &&
    (!q || `${x.name} ${x.phone} ${x.event_type}`.toLowerCase().includes(q.toLowerCase()))
  ), [quotes, filter, owner, q]);

  if (role === null) return <p className="eyebrow text-taupe">Cargando…</p>;
  if (role !== "admin") return <NoAccess />;

  return (
    <div data-testid="admin-dashboard">
      <p className="eyebrow text-taupe mb-3">Panel del estudio</p>
      <h1 className="font-display text-4xl sm:text-5xl text-plum">{{ pedidos: "Pedidos de presupuesto", agenda: "Agenda de eventos", fotos: "Fotos de eventos", imagenes: "Imágenes y videos del sitio", textos: "Textos del sitio", paletas: "Paletas de colores", estilos: "Estilos del catálogo", eventos: "Tipos de evento", servicios: "Servicios", paquetes: "Paquetes de servicios", opiniones: "Opiniones de clientes" }[tab]}</h1>
      <div className="flex flex-wrap gap-2 mt-8">
        {[["pedidos", "Pedidos"], ["agenda", "Agenda"], ["fotos", "Fotos"], ["imagenes", "Imágenes del sitio"], ["textos", "Textos"], ["paletas", "Paletas"], ["estilos", "Estilos"], ["eventos", "Tipos de evento"], ["servicios", "Servicios"], ["paquetes", "Paquetes"], ["opiniones", "Opiniones"]].map(([k, label]) => (
          <button key={k} data-testid={`admin-tab-${k}`} onClick={() => setTab(k)} className={`eyebrow px-5 py-3 rounded-full border ${tab === k ? "bg-plum text-ivory border-plum" : "border-sand"}`}>{label}</button>
        ))}
      </div>
      {tab === "fotos" && <div className="mt-10"><PhotoManager auth={auth} /></div>}
      {tab === "agenda" && <div className="mt-10"><Agenda quotes={quotes} auth={auth} /></div>}
      {tab === "imagenes" && <div className="mt-10"><MediaManager auth={auth} /></div>}
      {tab === "textos" && <div className="mt-10"><TextManager auth={auth} /></div>}
      {tab === "paletas" && <div className="mt-10"><PaletteManager auth={auth} /></div>}
      {tab === "estilos" && <div className="mt-10"><StyleManager auth={auth} /></div>}
      {tab === "eventos" && <div className="mt-10"><EventManager auth={auth} /></div>}
      {tab === "servicios" && <div className="mt-10"><ServiceManager auth={auth} /></div>}
      {tab === "paquetes" && <div className="mt-10"><PackageManager auth={auth} /></div>}
      {tab === "opiniones" && <div className="mt-10"><TestimonialManager auth={auth} /></div>}
      {tab === "pedidos" && <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-sand mt-10">
        {Object.entries(STATUS).map(([k, s]) => (
          <button key={k} data-testid={`admin-stat-${k}`} onClick={() => setFilter(filter === k ? "todos" : k)} className={`p-5 text-left transition-colors ${filter === k ? "bg-plum text-ivory" : "bg-ivory hover:bg-cream"}`}>
            <span className="font-display text-3xl block">{quotes.filter((x) => x.status === k).length}</span>
            <span className="eyebrow !text-[0.62rem] opacity-80">{s.label}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-8 items-center">
        <input data-testid="admin-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, teléfono o evento" className="flex-1 min-w-[220px] bg-white border border-sand px-4 py-3 text-sm outline-none focus:border-plum" />
        {["todas", "guada", "juli"].map((o) => (
          <button key={o} data-testid={`admin-owner-${o}`} onClick={() => setOwner(o)} className={`eyebrow px-4 py-3 rounded-full border ${owner === o ? "bg-plum text-ivory border-plum" : "border-sand"}`}>{o === "todas" ? "Todas" : o === "guada" ? "Guada" : "Juli"}</button>
        ))}
      </div>
      <div className="mt-8 grid gap-4">
        {shown.length === 0 && <p data-testid="admin-empty" className="text-ink/70 py-12">Todavía no hay pedidos con estos filtros.</p>}
        {shown.map((x) => <QuoteCard key={x.id} quote={x} onUpdate={update} resolve={resolve} />)}
      </div>
      </>}
    </div>
  );
};

export default function Admin() {
  return (
    <>
      <Show when="signed-in"><Shell><Dashboard /></Shell></Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </>
  );
}
