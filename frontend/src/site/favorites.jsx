import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

const KEY = "gj-moodboard";
const EVT = "moodboard-change";

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch { return []; }
};

const write = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVT));
};

export const toggleMood = (item) => {
  const items = read();
  const has = items.some((x) => x.key === item.key);
  write(has ? items.filter((x) => x.key !== item.key) : [...items, item]);
  toast(has ? "Quitado de tu moodboard" : "Guardado en tu moodboard");
};

export const clearMood = () => write([]);

export const addMood = (extra) => {
  const items = read();
  write([...items, ...extra.filter((x) => !items.some((i) => i.key === x.key))]);
};

export const useMoodboard = () => {
  const [items, setItems] = useState(read);
  useEffect(() => {
    const h = () => setItems(read());
    window.addEventListener(EVT, h);
    window.addEventListener("storage", h);
    return () => { window.removeEventListener(EVT, h); window.removeEventListener("storage", h); };
  }, []);
  return items;
};

// item: { key, type: "Estilo" | "Evento" | "Foto", name, img }
export const HeartButton = ({ item, className = "" }) => {
  const on = useMoodboard().some((x) => x.key === item.key);
  return (
    <button
      type="button"
      data-testid={`mood-toggle-${item.key}`}
      aria-label={on ? "Quitar del moodboard" : "Guardar en el moodboard"}
      aria-pressed={on}
      onClick={(e) => { e.stopPropagation(); toggleMood(item); }}
      className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-[background-color,transform] duration-300 active:scale-90 ${on ? "bg-white text-rose-600" : "bg-black/40 text-white hover:bg-black/60"} ${className}`}
    >
      <Heart size={16} fill={on ? "currentColor" : "none"} />
    </button>
  );
};
