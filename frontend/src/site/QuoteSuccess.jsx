import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { T } from "./texts";

export const QuoteSuccess = ({ done, onReset }) => (
  <motion.div data-testid="quote-success" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-plum text-ivory p-10 md:p-14 relative overflow-hidden rounded-3xl">
    <p data-testid="quote-success-status" className="eyebrow text-champagne mb-6">{done.id ? <><T k="exito.registrado" /> · #{done.id}</> : "Pedido sin registrar"}</p>
    <h3 className="font-display text-3xl md:text-4xl leading-tight"><T k="exito.titulo" /></h3>
    {!done.id && <p data-testid="quote-not-saved" className="mt-4 text-ivory max-w-md">No pudimos guardar tu pedido en el sitio. Envialo por WhatsApp para que nos llegue.</p>}
    <p className="mt-4 text-ivory/85 max-w-md">Se abrió WhatsApp con tu mensaje para {done.owner}. <T k="exito.texto" /></p>
    <div className="mt-10 flex flex-wrap gap-4">
      <a data-testid="quote-open-wa" href={done.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 bg-champagne text-plum eyebrow px-7 py-4 rounded-full hover:bg-ivory transition-colors">
        <MessageCircle size={16} /> <T k="exito.boton" />
      </a>
      <button data-testid="quote-new" onClick={onReset} className="eyebrow px-7 py-4 rounded-full border border-ivory/40 hover:border-ivory transition-colors"><T k="exito.nuevo" /></button>
    </div>
  </motion.div>
);
