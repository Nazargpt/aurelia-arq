import { useEffect, useState } from "react";
import axios from "axios";
import { EVENTS, SERVICES, STYLES } from "./content";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EVT = "texts-change";
let cache = null;
let request = null;

const slot = (key, label, value, long = false) => ({ key, label, value, long });
const name = (key, label, value) => ({ key, label, value, long: false, max: 40 });
// A list edited as one item per line.
const list = (key, label, items) => ({ key, label, value: items.join("\n"), long: true, list: true });
// Name and description of one item (event type, service or style).
const item = (prefix, title, text) => [name(`${prefix}.nombre`, `${title} · nombre`, title), slot(`${prefix}.texto`, `${title} · descripción`, text, true)];

// Every editable title and text of the public site, grouped by section (used by the site and by the panel).
export const TEXT_SLOTS = [
  { section: "Contacto · Instagram y email (se muestran en el pie y junto al formulario)", slots: [
    { key: "contacto.instagram", label: "Instagram", value: "", long: false, max: 80, kind: "instagram", placeholder: "@aurelia.eventos o el link del perfil" },
    { key: "contacto.email", label: "Email", value: "", long: false, max: 120, kind: "email", placeholder: "hola@aurelia.com" },
  ] },
  { section: "Portada", slots: [
    slot("hero.titulo1", "Título · primera línea", "Arquitectura"),
    slot("hero.titulo2", "Título · segunda línea", "para eventos"),
    slot("hero.texto", "Texto de presentación", "Somos Guada y Juli, estudiantes de Arquitectura en la UBA. Diseñamos cada evento como se proyecta un espacio: con planta, paleta y cada detalle pensado.", true),
    slot("hero.etiqueta", "Etiqueta sobre la imagen", "CABA · Provincia de Buenos Aires"),
  ] },
  { section: "Tipos de evento", slots: [
    slot("eventos.rotulo", "Rótulo", "Tipos de evento"),
    slot("eventos.titulo", "Título", "Una idea distinta para cada celebración"),
    slot("eventos.texto", "Texto", "Elegí tu evento y mirá cómo lo imaginamos. Las imágenes de concepto están creadas con IA; cuando hay fotos reales de nuestros eventos, las ves al lado.", true),
  ] },
  { section: "Tipos de evento · nombre, descripción e ideas de cada uno", slots: EVENTS.flatMap((e) => [...item(`evento.${e.id}`, e.name, e.text), list(`evento.${e.id}.ideas`, `${e.name} · ideas (una por línea)`, e.ideas)]) },
  { section: "Servicios", slots: [
    slot("servicios.rotulo", "Rótulo", "Servicios"),
    slot("servicios.titulo", "Título", "Todo lo que un evento necesita, proyectado"),
    slot("servicios.texto", "Texto", "Contratá un servicio puntual o la producción completa. Cada propuesta se arma a medida del lugar, la fecha y la cantidad de invitados.", true),
  ] },
  { section: "Servicios · nombre, descripción y qué incluye cada uno", slots: SERVICES.flatMap((s) => [...item(`servicio.${s.id}`, s.title, s.text), list(`servicio.${s.id}.incluye`, `${s.title} · qué incluye (uno por línea)`, s.includes)]) },
  { section: "Catálogo de estilos", slots: [
    slot("catalogo.rotulo", "Rótulo", "Catálogo de decoración"),
    slot("catalogo.titulo", "Título", "Encontrá el estilo de tu evento"),
    slot("catalogo.texto", "Texto", "Filtrá por tipo de evento, tocá un estilo para ver su ficha y guardá tus favoritos con el corazón. Todo se adapta al lugar y a tu paleta.", true),
  ] },
  { section: "Catálogo de estilos · nombre, descripción, mobiliario y detalles de cada uno", slots: STYLES.flatMap((s) => [...item(`estilo.${s.id}`, s.name, s.mood), list(`estilo.${s.id}.mobiliario`, `${s.name} · mobiliario (uno por línea)`, s.furniture), list(`estilo.${s.id}.detalles`, `${s.name} · detalles (uno por línea)`, s.items)]) },
  { section: "Paletas", slots: [
    slot("paletas.rotulo", "Rótulo", "Paletas combinadas"),
    slot("paletas.titulo", "Título", "Cada evento empieza por un color"),
    slot("paletas.texto", "Texto", "Combinaciones de color pensadas para ambientar. Elegí la que más te represente y la sumamos a tu pedido.", true),
  ] },
  { section: "Atmósferas", slots: [
    slot("galeria.rotulo", "Rótulo (con imágenes de referencia)", "Atmósferas de referencia"),
    slot("galeria.titulo", "Título (con imágenes de referencia)", "Espacios que nos inspiran"),
    slot("galeria.rotuloreal", "Rótulo (con fotos propias)", "Nuestros eventos"),
    slot("galeria.tituloreal", "Título (con fotos propias)", "Espacios que proyectamos"),
  ] },
  { section: "Opiniones", slots: [
    slot("opiniones.rotulo", "Rótulo", "Opiniones"),
    slot("opiniones.titulo", "Título", "Lo que dicen quienes celebraron con nosotras"),
  ] },
  { section: "Estudio", slots: [
    slot("estudio.rotulo", "Rótulo", "El estudio"),
    slot("estudio.titulo", "Título", "Dos arquitectas en formación, un mismo criterio"),
    slot("estudio.texto", "Texto", "Pensamos cada evento como un proyecto: estudiamos el espacio, dibujamos la planta, elegimos materiales y cuidamos la luz. La mirada de la arquitectura aplicada a la emoción de un día único.", true),
    slot("estudio.fundadoras", "Descripción de las fundadoras", "Estudiante de Arquitectura — Universidad de Buenos Aires"),
    slot("estudio.metodo", "Rótulo del método", "Método de trabajo"),
  ] },
  { section: "Cobertura", slots: [
    slot("cobertura.rotulo", "Rótulo", "Cobertura"),
    slot("cobertura.titulo", "Título", "Donde sea tu evento"),
  ] },
  { section: "Presupuesto", slots: [
    slot("presupuesto.rotulo", "Rótulo", "Presupuesto"),
    slot("presupuesto.titulo", "Título", "Contanos tu evento"),
    slot("presupuesto.texto", "Texto", "Completá el formulario y se abre WhatsApp con tu pedido listo para enviar. Respondemos con una propuesta a medida.", true),
  ] },
];

const DEFAULTS = Object.fromEntries(TEXT_SLOTS.flatMap((g) => g.slots.map((s) => [s.key, s.value])));

const load = () => {
  request = request || axios.get(`${API}/texts`).then((res) => {
    cache = Object.fromEntries((Array.isArray(res.data) ? res.data : []).map((t) => [t.key, t.value]));
    return cache;
  }).catch(() => { request = null; return {}; });
  return request;
};

export const refreshTexts = () => { request = null; load().then(() => window.dispatchEvent(new Event(EVT))); };

// Texts changed from the panel, by key.
export const useTexts = () => {
  const [texts, setTexts] = useState(cache || {});
  useEffect(() => {
    let alive = true;
    const sync = () => load().then((t) => alive && setTexts(t));
    sync();
    window.addEventListener(EVT, sync);
    return () => { alive = false; window.removeEventListener(EVT, sync); };
  }, []);
  return texts;
};

// Renders the text of a slot: the panel's version if there is one, the original otherwise.
export const T = ({ k }) => useTexts()[k] ?? DEFAULTS[k];
