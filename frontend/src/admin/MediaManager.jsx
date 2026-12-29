import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, RotateCcw, Upload } from "lucide-react";
import { MEDIA_SLOTS, Media, refreshMedia, useMedia } from "../site/media";
import { compress } from "./PhotoManager";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const CHUNK = 3 * 1024 * 1024;
const MAX_VIDEO = 40 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

// One replaceable place. `s.imageOnly` refuses videos; without `s.src` the place starts empty.
export const Slot = ({ s, auth }) => {
  const replaced = useMedia()[s.slot];
  const [progress, setProgress] = useState(null);

  const upload = async (file) => {
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    if (isVideo && s.imageOnly) return toast.error("Acá va una foto (JPG, PNG o WEBP).");
    if (isVideo && !VIDEO_TYPES.includes(file.type)) return toast.error("El video debe ser MP4, WEBM o MOV.");
    if (isVideo && file.size > MAX_VIDEO) return toast.error("El video supera los 40 MB. Probá con uno más corto o más liviano.");
    setProgress(0);
    try {
      const blob = isVideo ? file : await compress(file);
      const type = isVideo ? file.type : "image/jpeg";
      const total = Math.max(1, Math.ceil(blob.size / CHUNK));
      const uploadId = crypto.randomUUID().replace(/-/g, "");
      for (let i = 0; i < total; i += 1) {
        const body = new FormData();
        body.append("file", blob.slice(i * CHUNK, (i + 1) * CHUNK), "part");
        body.append("upload_id", uploadId);
        body.append("index", i);
        body.append("total", total);
        body.append("content_type", type);
        await axios.post(`${API}/media/${s.slot}/chunk`, body, await auth());
        setProgress(Math.round(((i + 1) / total) * 100));
      }
      refreshMedia();
      toast.success(`${s.label}: ${isVideo ? "video" : "imagen"} actualizado en el sitio`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message || "No se pudo subir el archivo");
    }
    setProgress(null);
  };

  const restore = async () => {
    if (!window.confirm(s.src ? `¿Volver a la imagen original en "${s.label}"?` : `¿Quitar la foto de "${s.label}"?`)) return;
    try {
      await axios.delete(`${API}/media/${s.slot}`, await auth());
      refreshMedia();
      toast.success(s.src ? "Imagen original restaurada" : "Foto quitada");
    } catch { toast.error("No se pudo restaurar"); }
  };

  return (
    <figure data-testid={`media-slot-${s.slot}`} className="bg-white border border-sand rounded-2xl overflow-hidden">
      <div className="relative aspect-[4/3] bg-sand">
        {replaced || s.src ? <Media slot={s.slot} src={s.src} alt={s.label} className="w-full h-full object-cover" /> : <span data-testid={`media-empty-${s.slot}`} className="absolute inset-0 grid place-items-center text-sm text-taupe">Sin foto</span>}
        {replaced && <span data-testid={`media-badge-${s.slot}`} className="absolute top-2 left-2 eyebrow !text-[0.58rem] bg-plum text-ivory px-2.5 py-1 rounded-full">{replaced.kind === "video" ? "Video propio" : "Imagen propia"}</span>}
        {progress !== null && <div className="absolute inset-0 bg-ink/60 text-ivory flex items-center justify-center gap-2 text-sm"><Loader2 size={16} className="animate-spin" /> Subiendo {progress}%</div>}
      </div>
      <figcaption className="p-3">
        <p className="text-sm text-plum leading-tight min-h-[2.5em]">{s.label}</p>
        <div className="flex items-center gap-2 mt-2">
          <label className={`eyebrow !text-[0.6rem] inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-plum/30 hover:border-plum cursor-pointer ${progress !== null ? "pointer-events-none opacity-50" : ""}`}>
            <Upload size={12} /> {replaced || s.src ? "Cambiar" : "Subir"}
            <input data-testid={`media-file-${s.slot}`} type="file" accept={s.imageOnly ? "image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"} className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {replaced && <button data-testid={`media-restore-${s.slot}`} onClick={restore} className="eyebrow !text-[0.6rem] inline-flex items-center gap-1.5 px-3 py-2 text-taupe hover:text-plum"><RotateCcw size={12} /> {s.src ? "Original" : "Quitar"}</button>}
        </div>
      </figcaption>
    </figure>
  );
};

export const MediaManager = ({ auth }) => (
  <div data-testid="media-manager">
    <p className="text-ink/75 max-w-2xl">Cambiá la imagen de cualquier lugar del sitio por una foto o un video propio (JPG, PNG, WEBP, MP4, WEBM o MOV; videos de hasta 40 MB). Los videos se reproducen solos, sin sonido y en bucle. “Original” vuelve a la imagen que venía con el sitio. Los lugares marcados como opcionales empiezan vacíos y se muestran cuando suben algo.</p>
    {MEDIA_SLOTS.map((g) => (
      <section key={g.section} className="mt-10">
        <h2 className="eyebrow text-taupe mb-4">{g.section} · {g.slots.length}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {g.slots.map((s) => <Slot key={s.slot} s={s} auth={auth} />)}
        </div>
      </section>
    ))}
  </div>
);
