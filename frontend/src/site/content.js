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
  { id: "eventos", label: "Eventos" },
  { id: "servicios", label: "Servicios" },
  { id: "catalogo", label: "Catálogo" },
  { id: "atmosferas", label: "Atmósferas" },
  { id: "estudio", label: "Estudio" },
  { id: "presupuesto", label: "Presupuesto" },
];

// AI concept images generated for the site.
const ai = (hash) => `https://static.prod-images.emergentagent.com/jobs/c3684aaa-4fb7-4ee2-9bc4-a19c9b174ce8/images/${hash}.jpeg`;

// `more`: photos of the service sheet; `includes`: what the service covers.
export const SERVICES = [
  { id: "decoracion", more: [ai("aa45bc16dcb2ab2924f85c6c1d5cf3963aa20a51a3757d4233fab16a103a5381"), ai("fadb7d0678fc9f9e0eff48974713c547f95886655282f4130d01346b1f9c4f86")], includes: ["Visita y relevamiento del lugar", "Concepto, moodboard y paleta", "Planta de distribución", "Textiles, velas y objetos", "Montaje y desarme"], n: "01", title: "Decoración & ambientación", text: "Concepto integral del espacio: materiales, texturas, color y recorridos pensados como un proyecto.", img: IMG.hero, span: "md:col-span-4 md:row-span-2" },
  { id: "amoblamiento", more: [ai("2a01eea985989b64d635367eec37e8f7556476fe1bdc2727274fc7317dfcf262"), ai("517844adc116bee9c7b327fac717bd5639d593d733d594ad8feed40fa18018bf")], includes: ["Livings y sillones", "Mesas y sillas para invitados", "Barras y mesas de apoyo", "Distribución en planta", "Traslado, armado y retiro"], n: "02", title: "Amoblamiento", text: "Livings, mesas, barras y lounges. Distribución en planta para que cada invitado tenga su lugar.", span: "md:col-span-2" },
  { id: "desfiles", more: [ai("ba2ca7e2fc0061b8a4c2352be16da88803611f7a80e2d1ca1de048f6c8ca9162"), ai("1758c6ca506c492c5244745b85fbad515ef74b72dca3bc44ceb0b9cd934ebd57")], includes: ["Pasarela y escenografía", "Disposición de sillas e invitados", "Backstage equipado", "Puesta de luz", "Coordinación del montaje"], n: "03", title: "Desfiles", text: "Pasarelas, escenografía efímera, backstage y puesta de luz para moda y lanzamientos.", span: "md:col-span-2", tone: "plum" },
  { id: "tarjeteria", more: [ai("2e55ab9a65d2062d10bdee5e79fbebcfabfd696264cd7a741f8dce9c2253bf1a"), ai("5427d2a8a95ee4c88283706c19211122f78640b2be5171e5f4eb00be6ad1ca44")], includes: ["Invitaciones impresas o digitales", "Menús y numeradores de mesa", "Seating plan", "Sobres, lacres y cintas", "Señalética del evento"], n: "04", title: "Tarjetería", text: "Invitaciones, menús, seating plan, sobres y lacres con identidad propia.", span: "md:col-span-2" },
  { id: "flores", more: [ai("62cb585909506ab796af7136340d1dcbed1080ae74be68616ff05853c3ea9d53"), ai("d8af5a5747c89c9004f954b7e2ac9e410719789f0417779223d9be8f6403afac")], includes: ["Centros de mesa", "Instalaciones colgantes", "Arcos y caminos de ceremonia", "Ramos y boutonnières", "Flores de estación"], n: "05", title: "Flores & botánica", text: "Arreglos, instalaciones colgantes y caminos verdes.", img: IMG.florals, span: "md:col-span-2" },
  { id: "iluminacion", more: [ai("6312c7519b2bfecd7b788b897aa65a61cae3f4498a2b9ecfc49b3fe791992324"), ai("2ee4a320ce2b44e534b3f16bbb228f7dad582ed4722ff29acc7a5bf0f01ed9a9")], includes: ["Guirnaldas y luces cálidas", "Velas y faroles", "Iluminación de árboles y muros", "Luz de pista y de mesas", "Instalación y retiro"], n: "06", title: "Iluminación", text: "Luz cálida, velas y guirnaldas: la atmósfera se diseña de noche.", span: "md:col-span-2", tone: "ocean" },
  { id: "mesas", more: [ai("792d6bd9ecde002a2bf9df3abcc5d99775bb2823b110c8bbe28d065036ca2098"), ai("c36fe6cfcc096ae67aba013bcc19abdba0a78d0d72c74b9b60e6223393174db8")], includes: ["Mesa dulce a medida", "Barras temáticas", "Vajilla, cristalería y mantelería", "Soportes y alturas", "Armado el día del evento"], n: "07", title: "Mesas dulces & styling", text: "Mesas dulces, barras temáticas y vajilla curada.", span: "md:col-span-2" },
  { id: "escenografia", more: [ai("e477bafdb167c966b9dd2f739595519b9313d67320dc6d258eaad2dcea9d1f49"), ai("afe2c973fadbbd92fd33c1fb710781478cb72e1a87c793da83617bb2b9af7428")], includes: ["Fondo para fotos", "Stands corporativos", "Señalética y cartelería", "Estructuras y paneles a medida", "Montaje y desarme"], n: "08", title: "Escenografía & stands", text: "Fondos de foto, stands corporativos y señalética para marcas.", img: IMG.runway2, span: "md:col-span-4" },
  { id: "organizacion", more: [ai("5b72bf107838f6958f77d0ab4902c04157a23dfef35b6743ecc2adeac755f457"), ai("9fe4e418b1d93a30abd729cfb145ea163bdc28a8ef3e5bc4dcaf27fcad0c5fc7")], includes: ["Cronograma del evento", "Búsqueda y coordinación de proveedores", "Visitas al lugar", "Coordinación del día", "Montaje y desarme"], n: "09", title: "Organización integral", text: "Cronograma, proveedores, montaje y desarme. Ustedes disfrutan; nosotras coordinamos cada detalle del día.", span: "md:col-span-6", tone: "sage" },
];

// Readable text colour over a base colour.
const inkFor = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#241416" : "#F6F1E9";
};

// Diagonal stripes for a palette of any size: the base colour takes a double share.
const stripes = (colors) => {
  const step = 100 / (colors.length + 1);
  return `linear-gradient(135deg, ${colors.map((c, i) => `${c} ${i ? (i + 1) * step : 0}% ${(i + 2) * step}%`).join(", ")})`;
};

export const combo = (id, name, colors, text, mood) => ({
  id, name, colors, text: text || inkFor(colors[0]), mood, hex: colors[0], swatch: stripes(colors),
});

// Each palette is a combination of three colours: base, accent and detail.
export const PALETTES = [
  combo("sage", "Sage & crema", ["#55553D", "#E6D9C6", "#C9AC90"], "#F6F1E9", "Natural y sereno: verde oliva, crema y arena"),
  combo("sand", "Arena & plum", ["#C9AC90", "#4A1E24", "#F6F1E9"], "#241416", "Cálido y elegante: arena con acento borravino"),
  combo("ocean", "Ocean & arena", ["#4B6365", "#C9AC90", "#F6F1E9"], "#F6F1E9", "Fresco y sobrio: verde azulado con arena"),
  combo("plum", "Plum & crema", ["#4A1E24", "#E6D9C6", "#846E57"], "#F6F1E9", "Intenso y sofisticado: borravino, crema y taupe"),
  combo("taupe", "Taupe & sage", ["#846E57", "#55553D", "#E6D9C6"], "#F6F1E9", "Terroso y orgánico: tonos tierra con verde oliva"),
  combo("ivory", "Marfil & ocean", ["#F6F1E9", "#4B6365", "#C9AC90"], "#241416", "Luminoso y minimal: marfil con verde azulado"),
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


export const EVENTS = [
  { id: "casamientos", name: "Casamientos", text: "Ceremonia, recepción y fiesta proyectadas como un solo recorrido: de la llegada al último baile.", ideas: ["Mesa imperial", "Instalación floral", "Seating plan"], img: ai("4d4db2b9bda2505a53d92cecf4160de2c59a0fd99c4728e992a6a5bccaac32cf") },
  { id: "quince", name: "15 años", text: "Una noche con identidad propia: entrada, pista, livings y rincón de fotos pensados para ella.", ideas: ["Pista espejada", "Cascada de flores", "Livings"], img: ai("b77c206504f00be1edbd40a91472291250cd400bbf90a12b632f9f7af17cb67a") },
  { id: "baby", name: "Baby shower", text: "Tonos suaves, arcos orgánicos y una mesa dulce delicada para esperar con calma y belleza.", ideas: ["Arco de globos mate", "Mesa dulce", "Rincón de juegos"], img: ai("2b2ebdd461baceafb2e605865659beadd1ddf218a24f334cac072c9f3f16ac38") },
  { id: "bautismos", name: "Bautismos", text: "Blancos, lino y olivo. Una celebración luminosa y serena, de día y en familia.", ideas: ["Mesa larga", "Ramas de olivo", "Souvenirs"], img: ai("6cf690015a4c14bdc1952297056887c794d4b6d9312ee53ced3e9c15acd939a5") },
  { id: "princesas", name: "Princesas", text: "Tul, dorado y rosas pastel: un cuento elegante, sin caer en lo recargado.", ideas: ["Techo de tul", "Corona & torta", "Mesa real"], img: ai("9048e202cf31a6137e16bfab29d724d57e0398bd592a050bd702b7af8493fd2a") },
  { id: "disney", name: "Disney", text: "El universo de tu película favorita reinterpretado con escenografía, luz y una paleta cuidada.", ideas: ["Castillo de fondo", "Luces mágicas", "Mesa temática"], img: ai("cbe5f8c8d53c568866e0b24cf4d292cb52df93f79e686cc395d252c168d3e50d") },
  { id: "vogue", name: "Vogue", text: "Blanco, negro y dorado. Pasarela, flashes y un fondo de fotos digno de tapa de revista.", ideas: ["Pasarela", "Photo wall", "Luz de estudio"], img: ai("20c8f1548d7cbd3c3d5289dc8eb1f9de3799af700c4b150b5cc7042ef21770ae") },
  { id: "cumples", name: "Cumpleaños especiales", text: "30, 40, 50 o el número que quieras celebrar: una cena íntima o una gran fiesta a tu medida.", ideas: ["Torre de copas", "Cena a la luz de velas", "Barra de tragos"], img: ai("9e9f903006e734577a3d7489417d8c84ee176b1f9fd0b90c2df2493d9be57e18") },
  { id: "empresariales", name: "Eventos empresariales", text: "Lanzamientos, fiestas de fin de año y presentaciones con la identidad de tu marca en cada detalle.", ideas: ["Escenario & pantalla", "Lounge", "Señalética de marca"], img: ai("5c6d42c8470d70009b4b1f4066a919c7f996e47badb1ee235ce7372b446caed9") },
  { id: "tematicos", name: "Eventos temáticos", text: "Años 20, cine, viajes, décadas: elegís el tema y lo convertimos en una escenografía inmersiva.", ideas: ["Escenografía", "Utilería de época", "Vestuario del salón"], img: ai("f665b255c4ef9de9b367ee0ab757ca20d4a6cf719bfb29091181bc06b592d8a7") },
];

export const STYLES = [
  { id: "minimal", more: [ai("023875a6a9ebdb50cf91b31515a8dac1120b0a00dd112619a2022cb413a20e2f"), ai("4efec535069bada69838f14e90e20996e92b262701949d04506d5d6b77f5d738")], furniture: ["Mesas de travertino o madera clara", "Sillones bouclé marfil", "Sillas de línea recta", "Vajilla de cerámica artesanal"], palettes: ["ivory", "sage", "taupe"], name: "Minimal arquitectónico", mood: "Líneas puras, piedra y mucho aire.", swatches: ["#F4EFEA", "#D8CFBC", "#8C8275"], items: ["Mesas de travertino", "Flor escultórica", "Velas finas"], para: ["casamientos", "bautismos", "empresariales", "vogue"], img: ai("e5a762fedfed2657883ee580ca57ff00b9a0a92f76133d9ebf2090a7f34b8d32") },
  { id: "boho", more: [ai("3b1a622ec635f63c3410a9a17bcbb4ee112f1cceda54a0fad965a88df56dd091"), ai("26a2c7d396734edca9063c708954fc47e1e1db6f088c5f881167603fa1322f5d")], furniture: ["Sillones peacock de ratán", "Mesas bajas de madera", "Alfombras kilim y almohadones", "Faroles de mimbre"], palettes: ["sand", "taupe", "sage"], name: "Boho botánico", mood: "Pampas, ratán y atardecer.", swatches: ["#C9A27E", "#B5653F", "#EFE4D2"], items: ["Sillones peacock", "Flores secas", "Almohadones & alfombras"], para: ["baby", "casamientos", "cumples", "quince"], img: ai("114f3d31d5b99c3a7debb44640222b80a37274ae02772f962f8d8afe41142567") },
  { id: "romantico", more: [ai("def208f558675ccc8fd29e08fbb47418811ebbde7f9226ad2faeaa8bdbec800a"), ai("4aae0622a13328de099a3cea7302691b6a70af794324691d0e85d5c6ccc89a4a")], furniture: ["Sillas Luis XV", "Mesas redondas con mantelería", "Espejos dorados antiguos", "Candelabros de plata"], palettes: ["sand", "plum", "ivory"], name: "Romántico clásico", mood: "Rosas, cristal y espejos antiguos.", swatches: ["#F1D9D2", "#FAF8F5", "#C5A059"], items: ["Arañas de cristal", "Peonías & rosas", "Vajilla de porcelana"], para: ["casamientos", "princesas", "quince", "bautismos", "disney"], img: ai("2cc3917a02a65e7f68f2997433ed993540aa9d4cbdc00aaad44c6685aa250e30") },
  { id: "glam", more: [ai("0c929ef452a7f781fa543faaed3197f68c7884b65f64553b079bbeac7c564bb6"), ai("bdf3bacd86ead42b8b97da534b78a8f946d8d06c73b065cfeafeacf9317b1c97")], furniture: ["Sillones de terciopelo", "Mesas y barra espejadas", "Candelabros dorados", "Torre de copas"], palettes: ["plum", "taupe", "ocean"], name: "Glam couture", mood: "Terciopelo ciruela y dorado.", swatches: ["#3E1E28", "#C5A059", "#191816"], items: ["Candelabros dorados", "Mesas espejadas", "Flores bordó"], para: ["vogue", "quince", "cumples", "empresariales", "tematicos"], img: ai("da514bf723ac73c0ab4f5e4099978fc70f47736dd58698d46803c6eb50a9cace") },
  { id: "rustico", more: [ai("f33926c5bd00f631ee9285dc3eeebb98886bc827682fd7b51a4010196fd1508d"), ai("344c7f4abf0a35b9e331da82c757fa3f76f43a13d5e41182604b432901b846c1")], furniture: ["Mesas largas de madera cruda", "Sillas crossback", "Barriles como mesas de apoyo", "Fardos con mantas de lino"], palettes: ["taupe", "sage", "sand"], name: "Rústico de campo", mood: "Madera, guirnaldas y cielo abierto.", swatches: ["#8A6B4A", "#707A65", "#EFE7D6"], items: ["Mesas de madera cruda", "Flores silvestres", "Guirnaldas de luz"], para: ["casamientos", "bautismos", "cumples"], img: ai("0b100400b18ead377d7c549f5ba03fab16e3fbf57cf44e79ea5a83bad8ea3556") },
  { id: "industrial", more: [ai("8d6f9cc7cc96ecc0be0cca6e082a46d963d12f6d62e749bbc089858a0077499f"), ai("b86db76d27ad503772ac74e68a5fde021bba6612420d40ee0bfe4ea815044546")], furniture: ["Sillas de metal negro", "Sillones chesterfield de cuero", "Barra de hierro y madera", "Lámparas de filamento"], palettes: ["ocean", "taupe", "ivory"], name: "Industrial moderno", mood: "Ladrillo, hierro y verde colgante.", swatches: ["#2B3D41", "#4A4A48", "#A0522D"], items: ["Sillas de metal", "Lámparas de filamento", "Instalación verde"], para: ["empresariales", "vogue", "tematicos", "cumples"], img: ai("2cd275aebdf3764dc5a9f86ce1fa2c2d2cf1f25e8f6584e6f2c888274e004e18") },
  { id: "jardin", more: [ai("dd6b998bfca49162282596ccc705c4a5ef4d84ec7c343ad71935c296674316ea"), ai("e84958310466f49e37f7d78b6917160e7b4e06a0b8983f1833f435a4eb7d40f3")], furniture: ["Sillas transparentes", "Carrito de dulces", "Hamaca con flores", "Vajilla vintage"], palettes: ["sage", "ivory", "sand"], name: "Jardín de cuento", mood: "Pasteles, arcos de flores y faroles.", swatches: ["#CDB7E0", "#F3E6A8", "#B9CFA8"], items: ["Arco floral", "Sillas transparentes", "Faroles de papel"], para: ["baby", "princesas", "disney", "tematicos"], img: ai("606fe173b1e862f848aca7688caa21d7be7e407f7a738d5ca9f7009806ecd1aa") },
  { id: "mediterraneo", more: [ai("f81006c045341d456ae99681f23fe8f8be740626801615630fde8561f1111e11"), ai("7e6c48025d9ccb03d9a0aa79108d0aef0f01139bfb6e11aa4bcdb9588a4f6c73")], furniture: ["Mesas de madera con lino", "Bancos con almohadones rayados", "Macetones de terracota con olivos", "Lámparas de mimbre"], palettes: ["ocean", "ivory", "sand"], name: "Mediterráneo", mood: "Limones, cerámica azul y lino.", swatches: ["#FAF8F5", "#3F6C9B", "#E3C44B"], items: ["Cerámica pintada", "Ramas de olivo", "Lámparas de mimbre"], para: ["casamientos", "bautismos", "cumples", "baby"], img: ai("5562524f526404fd5cbcc55d1e69e9e2210e094b623cdfd4ad4c07b441194cec") },
  { id: "infantil", more: [ai("cf3bf567272bea8988f10c3c8ff4c13db123b7011972e7c825badaab0c49ceec"), ai("4f99fe6d98115f4776dd7f5106d2435aab740b2c6e64985ee77cd873fd6d0feb")], furniture: ["Paneles con arco para el fondo", "Cilindros y cubos de distintas alturas", "Estantería para souvenirs", "Mesa y sillas bajas para chicos"], palettes: ["sand", "ocean", "ivory"], name: "Fiesta temática infantil", mood: "Arcos, globos y candy bar a medida.", swatches: ["#BAE6FD", "#FDE68A", "#FB7185"], items: ["Guirnalda de globos", "Candy bar personalizado", "Souvenirs a tono"], para: ["baby", "princesas", "disney", "cumples", "tematicos"], img: ai("6d028e10136e7db800217bad3fa4dc0b0b645c7f7c2851d2940627ccd3e9f18e") },
  { id: "civil", more: [ai("60650b37478bbe6d3c63293afe2ca0bb12db07f2c93bd322d208e6e0cbc75984"), ai("8af90c29339b335e376ca88f23e1ff97c268b0ec3e6d01931b6fcb5b66a0a405")], furniture: ["Sillas plegables de madera", "Mesa antigua para la firma", "Alfombras redondas de yute", "Canastos de ratán"], palettes: ["sage", "sand", "taupe"], name: "Civil al aire libre", mood: "Pasto, flores naturales y fibras.", swatches: ["#C9A27E", "#6B8F4E", "#F472B6"], items: ["Pasillo con canastos de flores", "Arreglos altos de pampas", "Flores naturales de estación"], para: ["casamientos", "bautismos", "cumples"], img: ai("16a24b54b6d6843a10cb54a6a7397fa6edd04717f2b8712d67f3df742e4a6071") },
];

export const EVENT_TYPES = [...EVENTS.map((e) => e.name), "Desfile", "Otro"];
export const ZONES = ["CABA", "Provincia de Buenos Aires"];
export const MARQUEE = ["Decoración", "Amoblamientos", "Desfiles", "Tarjetería", "Flores", "Iluminación", "Mesas dulces", "Casamientos", "15 años", "Baby shower", "Eventos temáticos", "CABA & Provincia de Buenos Aires"];
