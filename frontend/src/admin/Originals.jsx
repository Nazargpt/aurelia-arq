import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Trash2, Undo2 } from "lucide-react";
import { refreshTexts } from "../site/texts";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const removeBtn = "eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 border border-plum text-plum px-4 py-2.5 rounded-full hover:bg-plum hover:text-ivory transition-colors disabled:opacity-40";

// The items the site came with: the owners can take them off the site and bring them back.
// `items`: [{ id, name, hidden }]; `textKey` stores the removed ids; `locked` keeps the last visible one.
export const Originals = ({ testid, title, intro, items, textKey, locked = false, auth }) => {
  const [busy, setBusy] = useState(false);
  const toggle = async (s) => {
    const ids = items.filter((x) => (x.id === s.id ? !x.hidden : x.hidden)).map((x) => x.id);
    setBusy(true);
    try {
      if (ids.length) await axios.put(`${API}/texts/${textKey}`, { value: ids.join(",") }, await auth());
      else await axios.delete(`${API}/texts/${textKey}`, await auth());
      refreshTexts();
      toast.success(s.hidden ? `"${s.name}" vuelve a mostrarse en el sitio` : `"${s.name}" quitado del sitio`);
    } catch { toast.error("No se pudo guardar el cambio"); }
    setBusy(false);
  };
  return (
    <section data-testid={`${testid}-originals`} className="mt-8 bg-white border border-sand rounded-2xl p-6">
      <h2 className="eyebrow text-taupe mb-2">{title}</h2>
      <p className="text-sm text-ink/70 mb-5 max-w-2xl">{intro} Se pueden volver a mostrar cuando quieran.{locked && " Tiene que quedar al menos uno visible."}</p>
      <ul className="divide-y divide-sand">
        {items.map((s) => (
          <li key={s.id} data-testid={`${testid}-original-${s.id}`} className="py-3 flex flex-wrap items-center justify-between gap-3">
            <span className={s.hidden ? "text-ink/45 line-through" : "text-ink"}>{s.name}{s.hidden && <span className="eyebrow !text-[0.58rem] ml-3 no-underline inline-block text-taupe">Borrado del sitio</span>}</span>
            {s.hidden
              ? <button data-testid={`${testid}-show-${s.id}`} disabled={busy} onClick={() => toggle(s)} className="eyebrow !text-[0.62rem] inline-flex items-center gap-1.5 bg-plum text-ivory px-4 py-2.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-40"><Undo2 size={13} /> Volver a mostrar</button>
              : <button data-testid={`${testid}-hide-${s.id}`} disabled={busy || locked} onClick={() => toggle(s)} className={removeBtn}><Trash2 size={13} /> Borrar del sitio</button>}
          </li>
        ))}
      </ul>
    </section>
  );
};
