import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Order in which a list is shown on the public site.
// `items`: [{ id, name, img? }] as shown today; `saved`: the stored order; `path`: its endpoint.
export const Order = ({ testid, title, items, saved, path, refresh, auth }) => {
  const current = items.map((s) => s.id);
  const [edited, setIds] = useState(current);
  const [base, setBase] = useState(current.join());
  // The list changed under us (an item was added, removed or reordered elsewhere): start again from it.
  const stale = base !== current.join();
  if (stale) { setBase(current.join()); setIds(current); }
  const ids = stale ? current : edited;
  const [busy, setBusy] = useState(false);
  const dirty = ids.join() !== current.join();
  const move = (i, d) => setIds((v) => { const n = [...v]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const put = async (list, ok) => {
    setBusy(true);
    try { await axios.put(`${API}/${path}`, { ids: list }, await auth()); refresh(); toast.success(ok); } catch { toast.error("No se pudo guardar el orden"); }
    setBusy(false);
  };
  return (
    <section data-testid={testid} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="eyebrow text-taupe">{title}</h2>
        <div className="flex items-center gap-2">
          <button data-testid={`${testid}-save`} onClick={() => put(ids, "Orden actualizado en el sitio")} disabled={!dirty || busy} className="eyebrow !text-[0.62rem] bg-plum text-ivory px-4 py-2.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-30">Guardar orden</button>
          {saved.length > 0 && <button data-testid={`${testid}-restore`} onClick={() => window.confirm("¿Volver al orden original?") && put([], "Orden original restaurado")} disabled={busy} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 px-3 py-2.5 text-taupe hover:text-plum"><RotateCcw size={12} /> Original</button>}
        </div>
      </div>
      <ol className="grid sm:grid-cols-2 gap-x-8">
        {ids.map((id, i) => {
          const s = items.find((x) => x.id === id);
          return (
            <li key={id} data-testid={`${testid}-item-${id}`} className="flex items-center gap-3 py-2 border-b border-sand">
              <span className="font-mono-x text-xs text-taupe w-6">{String(i + 1).padStart(2, "0")}</span>
              {s.img && <img src={s.img} alt="" className="w-10 h-10 rounded-lg object-cover" />}
              <span className="flex-1 text-sm text-plum">{s.name}</span>
              <button data-testid={`${testid}-up-${id}`} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir ${s.name}`} className="p-2 text-taupe hover:text-plum disabled:opacity-25"><ArrowUp size={15} /></button>
              <button data-testid={`${testid}-down-${id}`} onClick={() => move(i, 1)} disabled={i === ids.length - 1} aria-label={`Bajar ${s.name}`} className="p-2 text-taupe hover:text-plum disabled:opacity-25"><ArrowDown size={15} /></button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
