import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { EVENTS, GALLERY, MARQUEE, NAV, OWNERS, SERVICES, STEPS, STYLES } from "./content";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EVT = "texts-change";
let cache = null;
let request = null;

const slot = (key, label, value, long = false) => ({ key, label, value, long });
// Names of items (shown on chips and buttons): they cannot be left empty.
const name = (key, label, value) => ({ key, label, value, long: false, required: true });
// A list edited as one item per line.
const list = (key, label, items) => ({ key, label, value: items.join("\n"), long: true, list: true });
// Name and description of one item (event type, service or style).
const item = (prefix, title, text) => [name(`${prefix}.nombre`, `${title} · nombre`, title), slot(`${prefix}.texto`, `${title} · descripción`, text, true)];
const AI_NOTE = "Imágenes de concepto creadas con IA.";

// Every editable title and text of the public site, grouped by section (used by the site and by the panel).
export const TEXT_SLOTS = [
  { section: "Contacto · Instagram y email (se muestran en el pie y junto al formulario)", slots: [
    { key: "contacto.instagram", label: "Instagram", value: "", long: false, max: 80, kind: "instagram", placeholder: "@aurelia.eventos o el link del perfil" },
    { key: "contacto.email", label: "Email", value: "", long: false, max: 120, kind: "email", placeholder: "hola@aurelia.com" },
  ] },
  { section: "Marca", slots: [
    name("marca.nombre", "Nombre (menú, pie y página del moodboard)", "Aurelia"),
    slot("marca.bajada", "Bajada del nombre", "Arquitectura para eventos"),
  ] },
  { section: "Menú", slots: [
    ...NAV.map((n) => slot(`menu.${n.id}`, `Ítem que lleva a “${n.label}” (vacío: se quita del menú)`, n.label)),
    slot("menu.boton", "Botón del menú", "Pedir presupuesto"),
    slot("menu.ingreso", "Link de ingreso (menú del celular)", "Ingresar al panel"),
  ] },
  { section: "Presentación", slots: [
    slot("intro.boton", "Botón para bajar", "Descubrir"),
  ] },
  { section: "Portada", slots: [
    slot("hero.titulo1", "Título · primera línea", "Arquitectura"),
    slot("hero.titulo2", "Título · segunda línea", "para eventos"),
    slot("hero.texto", "Texto de presentación", "Somos Guada y Juli, estudiantes de Arquitectura en la UBA. Diseñamos cada evento como se proyecta un espacio: con planta, paleta y cada detalle pensado.", true),
    slot("hero.etiqueta", "Etiqueta sobre la imagen", "CABA · Provincia de Buenos Aires"),
    slot("hero.boton1", "Botón principal", "Pedir presupuesto"),
    slot("hero.boton2", "Botón secundario", "Ver eventos"),
  ] },
  { section: "Cinta de palabras", slots: [
    list("cinta.palabras", "Palabras de la cinta (una por línea)", MARQUEE),
  ] },
  { section: "Tipos de evento", slots: [
    slot("eventos.rotulo", "Rótulo", "Tipos de evento"),
    slot("eventos.titulo", "Título", "Una idea distinta para cada celebración"),
    slot("eventos.texto", "Texto", "Elegí tu evento y mirá cómo lo imaginamos. Las imágenes de concepto están creadas con IA; cuando hay fotos reales de nuestros eventos, las ves al lado.", true),
    slot("eventos.boton1", "Botón principal", "Pedir presupuesto"),
    slot("eventos.boton2", "Botón secundario", "Ver estilos"),
    slot("eventos.sugeridos", "Rótulo de estilos sugeridos", "Estilos sugeridos"),
    slot("eventos.concepto", "Etiqueta de la imagen original", "Concepto · IA"),
    slot("eventos.propio", "Etiqueta de la imagen propia", "Nuestro trabajo"),
    slot("eventos.fotosreales", "Rótulo de las fotos reales", "Fotos reales de nuestros eventos"),
  ] },
  { section: "Tipos de evento · nombre, descripción e ideas de cada uno", slots: EVENTS.flatMap((e) => [...item(`evento.${e.id}`, e.name, e.text), list(`evento.${e.id}.ideas`, `${e.name} · ideas (una por línea)`, e.ideas)]) },
  { section: "Servicios", slots: [
    slot("servicios.rotulo", "Rótulo", "Servicios"),
    slot("servicios.titulo", "Título", "Todo lo que un evento necesita, proyectado"),
    slot("servicios.texto", "Texto", "Contratá un servicio puntual o la producción completa. Cada propuesta se arma a medida del lugar, la fecha y la cantidad de invitados.", true),
    slot("servicios.ficha.rotulo", "Ficha · rótulo", "Servicio"),
    slot("servicios.ficha.incluye", "Ficha · título de la lista", "Qué incluye"),
    slot("servicios.ficha.boton", "Ficha · botón", "Pedir este servicio"),
    slot("servicios.ficha.notaia", "Ficha · aclaración de imágenes de IA", AI_NOTE),
    slot("servicios.ficha.nota", "Ficha · nota final", "Cada propuesta se ajusta al lugar, la fecha y la cantidad de invitados.", true),
    slot("paquetes.rotulo", "Paquetes · rótulo", "Servicios combinados"),
    slot("paquetes.titulo", "Paquetes · título", "Paquetes pensados para resolver todo junto"),
    slot("paquetes.unidad", "Paquetes · palabra después de la cantidad", "servicios"),
    slot("paquetes.boton", "Paquetes · botón", "Pedir este paquete"),
  ] },
  { section: "Servicios · nombre, descripción y qué incluye cada uno", slots: SERVICES.flatMap((s) => [...item(`servicio.${s.id}`, s.title, s.text), list(`servicio.${s.id}.incluye`, `${s.title} · qué incluye (uno por línea)`, s.includes)]) },
  { section: "Catálogo de estilos", slots: [
    slot("catalogo.rotulo", "Rótulo", "Catálogo de decoración"),
    slot("catalogo.titulo", "Título", "Encontrá el estilo de tu evento"),
    slot("catalogo.texto", "Texto", "Filtrá por tipo de evento, tocá un estilo para ver su ficha y guardá tus favoritos con el corazón. Todo se adapta al lugar y a tu paleta.", true),
    slot("catalogo.todos", "Filtro que muestra todo", "Todos"),
    slot("catalogo.verficha", "Link para abrir la ficha", "Ver ficha"),
    slot("catalogo.elegir", "Botón para elegir el estilo", "Quiero este estilo"),
    slot("catalogo.ficha.rotulo", "Ficha · rótulo", "Ficha de estilo"),
    slot("catalogo.ficha.mobiliario", "Ficha · título del mobiliario", "Mobiliario incluido"),
    slot("catalogo.ficha.detalles", "Ficha · título de los detalles", "Detalles de ambientación"),
    slot("catalogo.ficha.paletas", "Ficha · título de las paletas", "Paletas recomendadas"),
    slot("catalogo.ficha.ideal", "Ficha · título de los eventos", "Ideal para"),
    slot("catalogo.ficha.notaia", "Ficha · aclaración de imágenes de IA", AI_NOTE),
    slot("catalogo.ficha.nota", "Ficha · nota final", "El mobiliario se ajusta al lugar y a la cantidad de invitados.", true),
  ] },
  { section: "Catálogo de estilos · nombre, descripción, mobiliario y detalles de cada uno", slots: STYLES.flatMap((s) => [...item(`estilo.${s.id}`, s.name, s.mood), list(`estilo.${s.id}.mobiliario`, `${s.name} · mobiliario (uno por línea)`, s.furniture), list(`estilo.${s.id}.detalles`, `${s.name} · detalles (uno por línea)`, s.items)]) },
  { section: "Paletas", slots: [
    slot("paletas.rotulo", "Rótulo", "Paletas combinadas"),
    slot("paletas.titulo", "Título", "Cada evento empieza por un color"),
    slot("paletas.texto", "Texto", "Combinaciones de color pensadas para ambientar. Elegí la que más te represente y la sumamos a tu pedido.", true),
    slot("paletas.boton", "Texto para elegir la paleta", "Elegir esta paleta"),
  ] },
  { section: "Atmósferas", slots: [
    slot("galeria.rotulo", "Rótulo (con imágenes de referencia)", "Atmósferas de referencia"),
    slot("galeria.titulo", "Título (con imágenes de referencia)", "Espacios que nos inspiran"),
    slot("galeria.rotuloreal", "Rótulo (con fotos propias)", "Nuestros eventos"),
    slot("galeria.tituloreal", "Título (con fotos propias)", "Espacios que proyectamos"),
    slot("galeria.todos", "Filtro que muestra todo", "Todos"),
  ] },
  { section: "Atmósferas · título y categoría de cada imagen de referencia", slots: GALLERY.flatMap((g, i) => [
    name(`galeria.${i}.titulo`, `Imagen ${i + 1} · título`, g.title), name(`galeria.${i}.categoria`, `Imagen ${i + 1} · categoría`, g.cat),
  ]) },
  { section: "Opiniones", slots: [
    slot("opiniones.rotulo", "Rótulo", "Opiniones"),
    slot("opiniones.titulo", "Título", "Lo que dicen quienes celebraron con nosotras"),
  ] },
  { section: "Estudio", slots: [
    slot("estudio.rotulo", "Rótulo", "El estudio"),
    slot("estudio.titulo", "Título", "Dos arquitectas en formación, un mismo criterio"),
    slot("estudio.texto", "Texto", "Pensamos cada evento como un proyecto: estudiamos el espacio, dibujamos la planta, elegimos materiales y cuidamos la luz. La mirada de la arquitectura aplicada a la emoción de un día único.", true),
    slot("estudio.cargo", "Cargo de las fundadoras", "Co-fundadora"),
    slot("estudio.fundadoras", "Descripción de las fundadoras", "Estudiante de Arquitectura — Universidad de Buenos Aires"),
    ...Object.values(OWNERS).flatMap((o) => [
      name(`estudio.${o.key}.nombre`, `${o.short} · nombre completo`, o.name),
      name(`estudio.${o.key}.apodo`, `${o.short} · nombre corto (botones y mensajes)`, o.short),
      { key: `estudio.${o.key}.whatsapp`, label: `${o.short} · WhatsApp (con código de país, solo números)`, value: o.phone, long: false, max: 20, kind: "phone", required: true, placeholder: "5491112345678" },
    ]),
    slot("estudio.metodo", "Rótulo del método", "Método de trabajo"),
    ...STEPS.flatMap((p, i) => [slot(`estudio.paso${i + 1}.titulo`, `Paso ${i + 1} · título`, p.title), slot(`estudio.paso${i + 1}.texto`, `Paso ${i + 1} · texto`, p.text, true)]),
  ] },
  { section: "Cobertura", slots: [
    slot("cobertura.rotulo", "Rótulo", "Cobertura"),
    slot("cobertura.titulo", "Título", "Donde sea tu evento"),
    name("cobertura.zona1.titulo", "Zona 1 · nombre (también en el formulario y el pie)", "CABA"),
    slot("cobertura.zona1.texto", "Zona 1 · texto", "Salones, terrazas, estudios, galerías y casas en toda la Ciudad.", true),
    name("cobertura.zona2.titulo", "Zona 2 · nombre (también en el formulario y el pie)", "Provincia de Buenos Aires"),
    slot("cobertura.zona2.texto", "Zona 2 · texto", "Quintas, estancias y espacios al aire libre. Logística coordinada.", true),
  ] },
  { section: "Presupuesto", slots: [
    slot("presupuesto.rotulo", "Rótulo", "Presupuesto"),
    slot("presupuesto.titulo", "Título", "Contanos tu evento"),
    slot("presupuesto.texto", "Texto", "Completá el formulario y se abre WhatsApp con tu pedido listo para enviar. Respondemos con una propuesta a medida.", true),
  ] },
  { section: "Presupuesto · formulario", slots: [
    slot("form.nombre", "Campo nombre", "Nombre y apellido *"),
    slot("form.nombre.ayuda", "Campo nombre · ejemplo", "Tu nombre"),
    slot("form.telefono", "Campo teléfono", "WhatsApp / teléfono *"),
    slot("form.telefono.ayuda", "Campo teléfono · ejemplo", "11 1234-5678"),
    slot("form.email", "Campo email", "Email"),
    slot("form.email.ayuda", "Campo email · ejemplo", "opcional"),
    slot("form.fecha", "Campo fecha", "Fecha estimada"),
    slot("form.horario", "Campo horario", "Horario del evento"),
    slot("form.invitados", "Campo invitados", "Invitados aprox."),
    slot("form.zona", "Campo zona", "Zona *"),
    slot("form.tipo", "Campo tipo de evento", "Tipo de evento *"),
    list("form.tipo.extra", "Opciones extra de tipo de evento (una por línea)", ["Desfile", "Otro"]),
    slot("form.servicios", "Campo servicios", "Servicios"),
    slot("form.estilo", "Campo estilo", "Estilo de decoración"),
    slot("form.paleta", "Campo paleta", "Paleta"),
    slot("form.ideas", "Campo ideas", "Ideas, lugar, referencias"),
    slot("form.ideas.ayuda", "Campo ideas · ejemplo", "Contanos lo que imaginás"),
    slot("form.responsable", "Campo con quién hablar", "¿Con quién querés hablar?"),
    slot("form.boton", "Botón de envío", "Enviar por WhatsApp"),
    slot("form.bloqueada.titulo", "Aviso de fecha no disponible · título", "Fecha no disponible"),
    slot("form.bloqueada.texto", "Aviso de fecha no disponible · texto", "Ese día no estamos tomando eventos. Te sugerimos elegir otra fecha; si no podés cambiarla, envianos el pedido igual y vemos cómo ayudarte.", true),
    slot("form.senada.titulo", "Aviso de fecha con evento · título", "Fecha con evento señado"),
    slot("form.senada.texto", "Aviso de fecha con evento · texto (después de los horarios)", "Podés elegir otro horario u otra fecha, o enviarnos el pedido igual y lo vemos juntos.", true),
    slot("form.whatsapp", "Primera línea del mensaje de WhatsApp (después del saludo)", "Les escribo desde la web para pedir presupuesto.", true),
    slot("exito.titulo", "Pedido enviado · título", "¡Gracias! Ya casi está."),
    slot("exito.registrado", "Pedido enviado · rótulo (antes del número)", "Pedido registrado"),
    slot("exito.texto", "Pedido enviado · texto (después del nombre de quien recibe)", "Si no se abrió, tocá el botón para enviarlo.", true),
    slot("exito.boton", "Pedido enviado · botón", "Abrir WhatsApp"),
    slot("exito.nuevo", "Pedido enviado · botón para otro pedido", "Nuevo pedido"),
  ] },
  { section: "Moodboard", slots: [
    slot("moodboard.boton", "Botón flotante y título", "Mi moodboard"),
    slot("moodboard.rotulo", "Rótulo", "Tus favoritos"),
    slot("moodboard.texto", "Texto", "Guardá estilos, eventos y fotos con el corazón y enviánoslos juntos por WhatsApp.", true),
    slot("moodboard.vacio", "Texto cuando está vacío", "Todavía no guardaste nada. Tocá el corazón en las imágenes que te gusten.", true),
    slot("moodboard.enviar", "Rótulo de envío", "Enviar por WhatsApp a"),
    slot("moodboard.compartir", "Botón para compartir", "Compartir con un link"),
    slot("moodboard.vaciar", "Link para vaciar", "Vaciar moodboard"),
    slot("compartido.rotulo", "Página compartida · rótulo", "Moodboard compartido"),
    slot("compartido.titulo", "Página compartida · título", "Ideas para nuestro evento"),
    slot("compartido.texto", "Página compartida · texto", "Alguien guardó estas ideas y las compartió con vos. Las imágenes de estilos y eventos son propuestas de concepto creadas con IA.", true),
    slot("compartido.guardar", "Página compartida · botón para guardar", "Guardar en mi moodboard"),
    slot("compartido.pedir", "Página compartida · botón de presupuesto (antes del nombre)", "Pedir presupuesto a"),
    slot("compartido.versitio", "Página compartida · link al sitio", "Ver el sitio"),
  ] },
  { section: "Pie de página", slots: [
    slot("pie.whatsapp", "Título de la columna de WhatsApp", "WhatsApp"),
    slot("pie.zona", "Título de la columna de zona", "Zona"),
    slot("pie.redes", "Título de la columna de redes", "Redes y contacto"),
    slot("pie.instagram", "Texto mientras no hay Instagram cargado", "Instagram · próximamente"),
    slot("pie.acceso", "Link de acceso al panel", "Acceso estudio"),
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

// For texts used outside JSX children (placeholders, messages): `const t = useT(); t("form.boton")`.
export const useT = () => {
  const texts = useTexts();
  return useCallback((k) => texts[k] ?? DEFAULTS[k], [texts]);
};

// A list slot as an array (one item per line, no blanks or repeats).
export const toLines = (value) => [...new Set((value ?? "").split("\n").map((x) => x.trim()).filter(Boolean))];
