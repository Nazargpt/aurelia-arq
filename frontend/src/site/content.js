const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;
const us = (id) => `https://images.unsplash.com/photo-${id}?crop=entropy&cs=srgb&fm=jpg&q=80&w=1400`;

export const IMG = {
  hero: us("1751257547111-9641cb540f4d"),
  runway: px(9509647),
  runway2: px(9511240),
  furniture: px(17056974),
  outdoor: us("1772127822562-a898d9f5733c"),
  table: px(36873712),
  sweet: px(41416165),
  stationery: px(11385660),
  stationery2: us("1646568779353-b9d2b903b3e1"),
  florals: px(9278713),
  installation: us("1617866900615-ad214dd1ccff"),
};

export const OWNERS = {
  guada: { key: "guada", name: "Guadalupe Blanco", short: "Guada", phone: "5491166470156", display: "11 6647-0156" },
  juli: { key: "juli", name: "Julieta Rodríguez", short: "Juli", phone: "5491122517283", display: "11 2251-7283" },
};

export const NAV = [
  { id: "servicios", label: "Servicios" },
  { id: "paletas", label: "Paletas" },
  { id: "atmosferas", label: "Atmósferas" },
  { id: "estudio", label: "Estudio" },
  { id: "presupuesto", label: "Presupuesto" },
];

export const SERVICES = [
  { id: "decoracion", n: "01", title: "Decoración & ambientación", text: "Concepto integral del espacio: materiales, texturas, color y recorridos pensados como un proyecto.", img: IMG.hero, span: "md:col-span-4 md:row-span-2" },
  { id: "amoblamiento", n: "02", title: "Amoblamiento", text: "Livings, mesas, barras y lounges. Distribución en planta para que cada invitado tenga su lugar.", span: "md:col-span-2" },
  { id: "desfiles", n: "03", title: "Desfiles", text: "Pasarelas, escenografía efímera, backstage y puesta de luz para moda y lanzamientos.", span: "md:col-span-2", tone: "plum" },
  { id: "tarjeteria", n: "04", title: "Tarjetería", text: "Invitaciones, menús, seating plan, sobres y lacres con identidad propia.", span: "md:col-span-2" },
  { id: "flores", n: "05", title: "Flores & botánica", text: "Arreglos, instalaciones colgantes y caminos verdes.", img: IMG.florals, span: "md:col-span-2" },
  { id: "iluminacion", n: "06", title: "Iluminación", text: "Luz cálida, velas y guirnaldas: la atmósfera se diseña de noche.", span: "md:col-span-2", tone: "ocean" },
  { id: "mesas", n: "07", title: "Mesas dulces & styling", text: "Mesas dulces, barras temáticas y vajilla curada.", span: "md:col-span-2" },
  { id: "escenografia", n: "08", title: "Escenografía & stands", text: "Fondos de foto, stands corporativos y señalética para marcas.", img: IMG.runway2, span: "md:col-span-4" },
  { id: "organizacion", n: "09", title: "Organización integral", text: "Cronograma, proveedores, montaje y desarme. Ustedes disfrutan; nosotras coordinamos cada detalle del día.", span: "md:col-span-6", tone: "sage" },
];

export const PALETTES = [
  { id: "sage", name: "Sage", hex: "#707A65", text: "#FAF8F5", mood: "Botánico, sereno, verde oliva" },
  { id: "sand", name: "Sand", hex: "#D8CFBC", text: "#3E1E28", mood: "Cálido, natural, piedra y lino" },
  { id: "ocean", name: "Ocean", hex: "#2B3D41", text: "#FAF8F5", mood: "Profundo, nocturno, sofisticado" },
  { id: "plum", name: "Plum", hex: "#3E1E28", text: "#E6D3A3", mood: "Couture, terciopelo y dorado" },
  { id: "taupe", name: "Taupe", hex: "#8C8275", text: "#FAF8F5", mood: "Arquitectónico, neutro, sobrio" },
  { id: "ivory", name: "Ivory", hex: "#F4EFEA", text: "#3E1E28", mood: "Luminoso, minimal, editorial" },
];

export const GALLERY = [
  { cat: "Bodas", title: "Mesa principal", img: IMG.hero },
  { cat: "Desfiles", title: "Pasarela de luz rasante", img: IMG.runway },
  { cat: "Amoblamiento", title: "Salón con mesas redondas", img: IMG.furniture },
  { cat: "Bodas", title: "Ceremonia al aire libre", img: IMG.outdoor },
  { cat: "Tarjetería", title: "Sobres con lacre", img: IMG.stationery },
  { cat: "Amoblamiento", title: "Cena a la luz de velas", img: IMG.table },
  { cat: "Desfiles", title: "Backstage & pasarela", img: IMG.runway2 },
  { cat: "Bodas", title: "Mesa dulce", img: IMG.sweet },
  { cat: "Tarjetería", title: "Papelería de casamiento", img: IMG.stationery2 },
];

export const STEPS = [
  { n: "01", title: "Escucha", text: "Nos cuentan la idea, el lugar y la fecha. Relevamos el espacio como lo haría un estudio de arquitectura." },
  { n: "02", title: "Proyecto", text: "Moodboard, paleta, planta de distribución y propuesta de mobiliario. Todo a la vista antes de producir." },
  { n: "03", title: "Producción", text: "Coordinamos proveedores, tarjetería, flores, luz y logística con un cronograma claro." },
  { n: "04", title: "Montaje", text: "Armamos, acompañamos el evento y desarmamos. Ustedes solo llegan y disfrutan." },
];

export const EVENT_TYPES = ["Casamiento", "Cumpleaños / 15 años", "Desfile", "Evento corporativo", "Lanzamiento de marca", "Baby shower / bautismo", "Otro"];
export const ZONES = ["CABA", "Provincia de Buenos Aires"];
export const MARQUEE = ["Decoración", "Amoblamientos", "Desfiles", "Tarjetería", "Flores", "Iluminación", "Mesas dulces", "CABA & Provincia de Buenos Aires"];
