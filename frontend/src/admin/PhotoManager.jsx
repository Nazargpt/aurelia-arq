import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Trash2, Upload } from "lucide-react";
import { EVENTS } from "../site/content";
import { useCustomEvents } from "../site/live";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const BASE = EVENTS.map((e) => e.name);
const MAX_SIDE = 2000;

// Resize in the browser so phone photos upload fast and stay under the server limit.
export const compress = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(url);
    const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * k);
    canvas.height = Math.round(img.height * k);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo procesar la imagen"))), "image/jpeg", 0.85);
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("El archivo no es una imagen válida")); };
  img.src = url;
});

export const PhotoManager = ({ auth }) => {
  const [photos, setPhotos] = useState([]);
  const [title, setTitle] = useState("");
  const added = useCustomEvents().map((e) => e.name);
  const CATEGORIES = [...BASE, ...added, "Desfiles", "Tarjetería", "Otros"];
  const [category, setCategory] = useState(BASE[0]);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  const load = useCallback(async () => {
    const res = await axios.get(`${API}/photos`);
    setPhotos(Array.isArray(res.data) ? res.data : []);
  }, []);
  useEffect(() => { load().catch(() => toast.error("No se pudieron cargar las fotos")); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!file || title.trim().length < 2) return toast.error("Elegí una foto y escribí un título.");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", await compress(file), "foto.jpg");
      body.append("title", title.trim());
      body.append("category", category);
      await axios.post(`${API}/photos`, body, await auth());
      toast.success("Foto publicada en la galería");
      setTitle(""); setFile(null);
      if (input.current) input.current.value = "";
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message || "No se pudo subir la foto");
    }
    setBusy(false);
  };

  const remove = async (p) => {
    if (!window.confirm(`¿Quitar "${p.title}" de la galería?`)) return;
    try {
      await axios.delete(`${API}/photos/${p.id}`, await auth());
      setPhotos((all) => all.filter((x) => x.id !== p.id));
      toast.success("Foto quitada");
    } catch { toast.error("No se pudo quitar la foto"); }
  };

  const field = "w-full bg-white border border-sand rounded-2xl px-4 py-3 text-sm outline-none focus:border-plum";
  return (
    <div data-testid="photo-manager">
      <p className="text-ink/75 max-w-2xl">Las fotos que subas acá reemplazan a las imágenes de referencia en la sección “Atmósferas” del sitio. Mientras no haya ninguna, se siguen mostrando las de referencia.</p>
      <form data-testid="photo-form" onSubmit={submit} className="mt-8 bg-white border border-sand rounded-2xl p-6 grid md:grid-cols-12 gap-4 items-end">
        <label className="md:col-span-4"><span className="eyebrow text-taupe block mb-2">Foto (JPG, PNG o WEBP)</span>
          <input ref={input} data-testid="photo-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm w-full" /></label>
        <label className="md:col-span-4"><span className="eyebrow text-taupe block mb-2">Título</span>
          <input data-testid="photo-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Ej: Casamiento en Pilar" className={field} /></label>
        <label className="md:col-span-2"><span className="eyebrow text-taupe block mb-2">Categoría</span>
          <select data-testid="photo-category" value={category} onChange={(e) => setCategory(e.target.value)} className={field}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <button data-testid="photo-submit" disabled={busy} className="md:col-span-2 eyebrow inline-flex items-center justify-center gap-2 bg-plum text-ivory px-5 py-3.5 rounded-full hover:bg-ocean transition-colors disabled:opacity-60">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} {busy ? "Subiendo" : "Subir"}
        </button>
      </form>
      {photos.length === 0 && <p data-testid="photo-empty" className="text-ink/70 py-12">Todavía no subieron fotos propias.</p>}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {photos.map((p) => (
          <figure key={p.id} data-testid={`photo-item-${p.id}`} className="bg-white border border-sand rounded-2xl">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-sand"><img src={`${API}/photos/${p.id}/file`} alt={p.title} loading="lazy" className="w-full h-full object-cover" /></div>
            <figcaption className="p-3 flex items-start justify-between gap-2">
              <span><span className="eyebrow !text-[0.6rem] text-taupe block">{p.category}</span><span className="text-sm text-plum">{p.title}</span></span>
              <button data-testid={`photo-delete-${p.id}`} onClick={() => remove(p)} aria-label={`Quitar ${p.title}`} className="p-2 text-taupe hover:text-plum"><Trash2 size={16} /></button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};
