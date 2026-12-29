# PRD — Guada & Juli · Estudio de eventos

## Original problem statement
"necesito una app de organizacion y decoracion para eventos con todos los servicios que sean aplicables, decoracion, amoblamientos, desfiles, tarjeteria, etc. las responsables que son las dueñas son: Guadalupe Blanco (estudiante de arquitectura en UBA) y Julieta Rodriguez (estudiante de arquitectura en UBA). Quiero un diseño con nivel, minimalista y moderna. En adjuntos tenemos unas paleta de colores y tipografia para que la sigas"
Answers: sitio para clientes + panel; logo provisorio desde "Guada y Juli"; pedido de presupuesto abre WhatsApp; WhatsApp Guada 1166470156, Juli 1122517283; Instagram/email después; zona CABA y Provincia de Buenos Aires. Emails de admin: aún no definidos.

## Architecture
- React (CRA) + framer-motion + lenis + react-fast-marquee; FastAPI + MongoDB.
- Clerk (Emergent-managed) sign-in, email + Google. Admin = verified email in ADMIN_EMAIL (not set yet → panel locked).
- API: POST /api/quotes (public), GET /api/me, GET /api/quotes (admin), PATCH /api/quotes/{id} (admin: status, notes).

## User personas
- Clientes (parejas, marcas, empresas) que piden presupuesto.
- Guada y Juli (dueñas) gestionando pedidos.

## Implemented (2026-12-26)
- Sitio: hero con reveal por línea + arco con parallax/3D, marquee, bento de 9 servicios, paletas interactivas (Sage/Sand/Ocean/Plum/Taupe/Ivory), galería filtrable de referencia, estudio (dueñas + método), cobertura, formulario de presupuesto → guarda en DB y abre WhatsApp de la responsable elegida, footer.
- Monograma G&J SVG + favicon.
- Panel /admin: métricas por estado, filtros, búsqueda, cambio de estado, notas, WhatsApp al cliente.

## Implemented (2026-12-26, iteración 2)
- Sección "Tipos de evento" (10): casamientos, 15 años, baby shower, bautismos, princesas, Disney, Vogue, cumpleaños especiales, empresariales, temáticos. Lista interactiva + imagen (desktop), carrusel (móvil). Botones: pedir presupuesto (preselecciona el evento) y ver estilos (filtra el catálogo).
- Catálogo de decoración (8 estilos) con imágenes generadas por IA, filtro por tipo de evento, "Quiero este estilo" → preselecciona el estilo en el formulario.
- Quote: nuevo campo `style` (API, WhatsApp, panel). Datos en frontend/src/site/content.js (EVENTS, STYLES).
- Probado con Playwright en preview (desktop + 390px). Producción requiere re-publicar.

## Implemented (2026-12-26, iteración 3)
- Hero: "Arquitectura para eventos".
- Ficha de estilo (diálogo): 3 imágenes IA por estilo, mobiliario incluido, detalles, paletas recomendadas, ideal para, "Quiero este estilo".
- Mi moodboard: corazón en estilos, eventos y fotos; guardado en el navegador (localStorage); panel lateral y envío por WhatsApp a Guada o Juli.
- Fotos reales: pestaña "Fotos" en /admin (subir con título y categoría, quitar = baja lógica). Emergent Object Storage (backend/storage.py). API: GET /api/photos (público), GET /api/photos/{id}/file (público), POST y DELETE /api/photos (admin). Si hay fotos propias, la galería "Atmósferas" las muestra en lugar de las de referencia.
- Tests: backend/tests/test_photos.py. La pantalla de carga del panel no se probó con sesión real (ADMIN_EMAIL sin definir).

## Implemented (2026-12-26, iteración 4)
- Compartir moodboard: botón "Compartir con un link" → POST /api/moodboards (guarda solo claves del catálogo) y página pública /moodboard/:id (ver ideas, guardarlas en el propio moodboard, pedir presupuesto por WhatsApp con el link). GET /api/moodboards/{id}.
- Fotos por evento: en "Tipos de evento" las fotos reales cuya categoría coincide con el evento aparecen como miniaturas junto a la imagen de concepto (etiquetas "Concepto · IA" / "Foto real"); contador por evento en la lista. Hook compartido site/photos.js.
- Tests: backend/tests/test_moodboards.py, test_photos.py (2 passed).

## Implemented (2026-12-26, iteración 5)
- Moodboard en panel: el formulario adjunta las claves del moodboard al pedido (`moodboard` en Quote, validadas); QuoteCard muestra miniaturas con tipo y nombre (resolver compartido site/catalog.js).
- Opiniones: pestaña "Opiniones" en /admin (alta y baja lógica); sección pública "Opiniones" visible solo si hay al menos una. API: GET /api/testimonials (público), POST y DELETE (admin).
- Tests: backend/tests (3 passed). Pantallas del panel verificadas con una vista temporal sin sesión (ya eliminada); login real pendiente de ADMIN_EMAIL.

## Implemented (2026-12-26, iteración 6)
- Agenda: pestaña "Agenda" en /admin con calendario mensual de pedidos "Señado" (horario y nombre por día, próximos eventos, señados sin fecha). Fecha y horario (desde/hasta) editables en cada pedido (PATCH /api/quotes/{id}).
- Formulario: nuevos campos de horario (event_time, event_end). GET /api/availability?date=YYYY-MM-DD (público, solo horarios) → aviso al cliente "ese día ya tenemos un evento de HH:MM a HH:MM"; no bloquea el envío.
- Tests: backend/tests (4 passed).

## Implemented (2026-12-26, iteración 7)
- Acceso al panel: ADMIN_EMAIL (backend/.env) = guadabblanco@gmail.com, rodriguezjjulieta0204@gmail.com. Cada una se registra en /sign-up con ese email (o Google) y queda admin al verificarlo. En producción ADMIN_EMAIL debe existir también como secreto Live antes de re-publicar.
- Bloqueo de fechas: en Agenda, formulario "Días no disponibles" (desde/hasta/motivo), días marcados en el calendario, lista y baja lógica. API: GET/POST/DELETE /api/blocks (admin). /api/availability devuelve `blocked` (sin motivo) y el formulario avisa "Fecha no disponible".
- Tests: backend/tests (5 passed). Login real con los emails de las dueñas no probado (requiere su verificación de email).

## Implemented (2026-12-26, iteración 8)
- Recordatorio de evento: cron diario 09:00 (Buenos Aires) en .emergent/crons.yml → POST /api/cron/event-reminders (Bearer WEBHOOK_CRON_SECRET, idempotente por X-Webhook-Id, trabajo en segundo plano). backend/reminders.py envía un email resumen a ADMIN_EMAIL con los eventos "Señado" a 3 días o menos (aviso "3d") y a 1 día o menos (aviso "1d"), una sola vez por etapa (`reminders_sent` en el pedido). Email gestionado por Emergent (backend/emailer.py + email_guard.py), remitente "Guada & Juli".
- Tests: backend/tests (6 passed); envío real probado a delivered@resend.dev (202). No se envió ningún email de prueba a las dueñas.

## Implemented (2026-12-26, iteración 9)
- Checklist del evento: en pedidos "Señado"/"Realizado" (admin/Checklist.jsx) lista de 11 tareas base (seña, relevamiento, proveedores, mobiliario, flores, tarjetería, luz, cronograma, montaje, desarme…), tildar, agregar y quitar tareas, progreso n/total; se guarda en `checklist` del pedido (PATCH /api/quotes/{id}). Progreso visible también en la Agenda.
- Tests: backend/tests (7 passed).

## Implemented (2026-12-26, iteración 10) — Rediseño visual completo
- Nueva dirección: moderna, minimalista, joven. Tipografías Outfit (títulos, bold, sin mayúsculas ni tracking ancho) + Plus Jakarta Sans + JetBrains Mono. Se quitaron Cormorant/Space Mono, arco del hero, grilla blueprint, grano y filetes dorados.
- Una paleta por sección mediante clases `.pal-*` en index.css que re-mapean los tokens (--c-ivory, --c-plum, …) usados por Tailwind: nav pizarra, hero blanco+cobalto, cinta cobalto, eventos manteca+mandarina, servicios oscuro+menta, catálogo lila+violeta, paletas zinc+rosa, galería aqua+teal, opiniones coral, estudio lima, cobertura índigo, presupuesto amarillo+verde WhatsApp, footer negro.
- Hero nuevo: titular grande, dos fotos superpuestas inclinadas con parallax y etiquetas. Bordes redondeados (2xl/3xl), botones píldora, animaciones más rápidas. Nuevo isotipo/favicon "g&j".
- La sección "Paletas" conserva los 6 colores originales de la marca (contenido, no estilo). Panel /admin hereda los tokens; no se revisó con sesión.
- design_guidelines.json reemplazado por la nueva guía.

## Implemented (2026-12-26, iteración 11)
- Paletas para clientes reemplazadas por 6 combinaciones de 3 colores (content.js PALETTES: celeste, durazno, lima, frutilla, menta, noche; campos colors/swatch). Estilos re-mapeados; pedidos viejos con ids anteriores se muestran en el panel como "(anterior)".
- Referencias revisadas (solo ideas, sin copiar imágenes): IG @monicacruzfilippi (bodas al aire libre, tonos tierra, pampas, canastos de ratán, centros altos dorados, 15 temáticos con luz azul, neón) y @creandojuntos.mg (infantiles temáticos: paneles con arco, columnas de globos, cilindros, candy bar y souvenirs personalizados). Ideas pendientes de sumar si la usuaria lo pide: servicio Candy bar/souvenirs, estilo "Fiesta temática infantil", "Civil al aire libre".

## Implemented (2026-12-26, iteración 12)
- Catálogo: 2 estilos nuevos con ficha completa e imágenes IA (3 c/u): "Fiesta temática infantil" (id infantil) y "Civil al aire libre" (id civil). Total 10 estilos.

## Implemented (2026-12-26, iteración 13) — Rediseño minimalista con la paleta de referencia + medios editables
- Estilo: minimalista, tipografía Outfit liviana (300/400), mucho aire. Colores tomados de las dos imágenes adjuntas por la usuaria (Sage #55553D, Sand #C9AC90, Ocean #4B6365, Plum #4A1E24, Taupe #846E57, Cream #E6D9C6, marfil #F6F1E9), combinados por sección con las clases `.pal-*` de index.css: portada marfil+plum, cinta plum, eventos sand, servicios crema, catálogo marfil+ocean, paletas taupe, galería ocean, opiniones sage, estudio marfil+sage, cobertura plum, presupuesto cream, pie casi negro.
- Hero nuevo: titular grande liviano + imagen/video panorámico con parallax. Isotipo circular plum "g&j".
- Medios editables: pestaña "Imágenes del sitio" en /admin (admin/MediaManager.jsx) con 54 lugares (portada, 10 eventos, 4 servicios, 30 del catálogo, 8 de galería, cobertura). Acepta JPG/PNG/WEBP (se comprimen) y MP4/WEBM/MOV hasta 40 MB, subida por partes de 3 MB con progreso; "Original" restaura. Los videos se reproducen en silencio y en bucle.
- API: GET /api/media (público), POST /api/media/{slot}/chunk y DELETE /api/media/{slot} (admin, baja lógica), GET /api/media/{id}/file con soporte Range. Front: site/media.jsx (useMedia, <Media/>, MEDIA_SLOTS).
- Tests: backend/tests (8 passed). Panel no probado con sesión real.
- Nota: design_guidelines.json quedó desactualizado respecto de este estilo.

## Implemented (2026-12-26, iteración 14)
- Textos editables: pestaña "Textos" en /admin (admin/TextManager.jsx) con 32 textos (rótulo, título y texto de cada sección + portada). Front: site/texts.jsx (TEXT_SLOTS, <T k/>, useTexts). API: GET /api/texts (público), PUT y DELETE /api/texts/{key} (admin, baja lógica = volver al original). No incluye los textos de cada servicio/evento/estilo individual (siguen en content.js).
- Video con sonido: los videos subidos desde el panel muestran el botón "Ver con sonido" que abre un reproductor grande con controles y audio (site/media.jsx VideoLightbox; Esc o clic afuera cierra). Miniaturas sin botón.
- Paletas acordes: PALETTES ahora son 6 combinaciones en los tonos del sitio (ids sage, sand, ocean, plum, taupe, ivory); estilos re-mapeados; sección Paletas con fondo oscuro para que todas resalten.
- Tests: backend/tests (9 passed). Panel no probado con sesión real.

## Implemented (2026-12-26, iteración 15) — Tipografía de la referencia
- Todo el sitio (y panel / login) en Cormorant Garamond, la serif de alto contraste más cercana a la de las imágenes de paleta adjuntas (SAGE / SAND / OCEAN / PLUM / IVORY en mayúsculas espaciadas). Títulos (.font-display): mayúsculas, peso 400, tracking 0.14em. Rótulos, menú y botones (.eyebrow): mayúsculas 600, tracking 0.24em. Texto corrido: peso 500 con font-size-adjust 0.46 y números alineados. Se quitaron Outfit, Plus Jakarta Sans y JetBrains Mono. Isotipo "G&J" en la misma serif.
- Se mantiene el layout minimalista y las paletas por sección de la iteración 13.

## Implemented (2026-12-26, iteración 16) — Marca Aurelia
- Marca definitiva: AURELIA · Arquitectura para eventos (logo provisto por la usuaria: "A" abierta con punto). Isotipo redibujado en SVG (site/Brand.jsx, usa currentColor) en menú, pie, panel, login y favicon; no se incrusta el archivo subido.
- Segunda referencia (PLUM en letras doradas): pie en plum #3D1618 con logo y textos en dorado #C8A46A; favicon plum + dorado.
- Renombrado en título/meta, pie, moodboard compartido, remitente de emails ("Aurelia") y API. Se conserva "Somos Guada y Juli…" en la presentación (editable desde Textos).

## Implemented (2026-12-26, iteración 17) — Acceso visible al panel
- Icono de usuario en el menú (escritorio y celular) + "Ingresar al panel" en el menú móvil -> /admin (redirige a /sign-in sin sesión).
- /sign-in y /sign-up explican que no hay credenciales precargadas: cada dueña crea su cuenta con su email habilitado (ADMIN_EMAIL) y elige contraseña, o entra con Google.
- Correcciones tras revisión: el formulario avisa "Pedido sin registrar" si no se pudo guardar; videos de 34-40 MB ya no se rechazan (chunk 3 MiB); cambiar la fecha de un evento reinicia sus recordatorios; guardado del checklist en serie.
- Pendientes de la revisión (no corregidos): rol admin guardado no se revalida contra ADMIN_EMAIL; CORS abierto con credenciales; revocación de sesión Clerk; moodboard no refleja imágenes reemplazadas; edición simultánea de fecha/horario; paletas anteriores en pedidos viejos. Informe: /app/.emergent/testing/reports/iteration_1/run-report.json

## Implemented (2026-12-27, iteración 18) — Nombres editables y paletas administrables
- Nombres editables desde la pestaña Textos: cada tipo de evento (10), servicio (9) y estilo del catálogo (10). Claves `evento.{id}.nombre`, `servicio.{id}.nombre`, `estilo.{id}.nombre`; hook `useContent()` en site/live.js aplica los nombres en sitio, formulario, WhatsApp, moodboard y panel. Las fotos reales siguen archivadas por el nombre original del evento (`cat`).
- Paletas administrables: pestaña "Paletas" (admin/PaletteManager.jsx) para agregar paletas nuevas (3 colores, nombre, descripción), modificar las del sitio (con "volver a la original") y quitar las agregadas. API: GET /api/palettes (público), PUT y DELETE /api/palettes/{id} (admin, baja lógica, máx. 30). Hook `usePalettes()` combina las del sitio con los cambios.
- Tests: backend/tests/test_palettes.py (10 passed en total).

## Implemented (2026-12-27, iteración 19) — Descripciones y paletas por estilo
- Descripciones editables (pestaña Textos): `evento.{id}.texto`, `servicio.{id}.texto`, `estilo.{id}.texto` junto al nombre de cada ítem.
- Paletas recomendadas por estilo (pestaña Paletas): se guardan como texto `estilo.{id}.paletas` (ids separados por coma) y `useContent()` las aplica en la ficha; "volver a las originales" disponible.

## Implemented (2026-12-27, iteración 20) — Instagram y email
- Pestaña Textos > "Contacto": Instagram (acepta @usuario o link; se guarda como @usuario) y email (validado). Claves `contacto.instagram`, `contacto.email`.
- site/Contact.jsx (`useContact`, `ContactLinks`): links en el pie ("Redes y contacto") y debajo de los WhatsApp junto al formulario. Sin datos: "Instagram · próximamente" en el pie y nada junto al formulario.

## Implemented (2026-12-27, iteración 21) — Mobiliario y detalles editables
- Pestaña Textos, por estilo: `estilo.{id}.mobiliario` y `estilo.{id}.detalles` (un ítem por línea, máx. 400 caracteres); `useContent()` los aplica en la ficha y en la tarjeta del catálogo.

## Implemented (2026-12-27, iteración 22) — Ideas por evento y estilos propios
- Ideas por evento: `evento.{id}.ideas` (una por línea) en la pestaña Textos.
- Estilos propios: pestaña "Estilos" (admin/StyleManager.jsx). API GET /api/styles (público), PUT/DELETE /api/styles/{id} (admin, id con prefijo "x", baja lógica, máx. 30). Fotos en los slots de media `estilo-{id}-0..2` (solo imágenes; reutiliza `Slot` de MediaManager). `useContent()` suma el estilo al catálogo, filtros, ficha, formulario y moodboard cuando tiene foto principal.
- site/live.js: `makeStore` (listas cacheadas) para paletas y estilos. Tests: backend/tests/test_styles.py (11 passed).

## Implemented (2026-12-27, iteración 23) — Tipos de evento propios y orden del catálogo
- Tipos de evento propios: pestaña "Tipos de evento" (admin/EventManager.jsx). API GET /api/events (público), PUT/DELETE /api/events/{id} (admin, id con prefijo "x", baja lógica, máx. 20). Campos: nombre, descripción, ideas (hasta 6), estilos sugeridos. Foto en el slot de media `evento-{id}` (solo imagen); visible en sitio, filtros, formulario y categorías de Fotos cuando tiene foto.
- Orden del catálogo: sección en la pestaña "Estilos" (flechas + Guardar orden / Original). API GET/PUT /api/style-order (colección settings, key style_order). `useContent()` ordena los estilos.
- Tests: backend/tests/test_events.py (12 passed).

## Implemented (2026-12-27, iteración 24) — Servicios propios
- Pestaña "Servicios" (admin/ServiceManager.jsx). API GET /api/services (público), PUT/DELETE /api/services/{id} (admin, id con prefijo "x", baja lógica, máx. 20). Campos: nombre y descripción; foto opcional en el slot de media `servicio-{id}` (solo imagen).
- `useContent().services` suma los servicios propios (visibles al crearlos) en la sección Servicios, el formulario, el mensaje de WhatsApp y el panel.
- Tests: backend/tests/test_services.py (13 passed).

## Implemented (2026-12-28, iteración 25) — Paletas de 2 a 6 colores + presentación animada
- Paletas: `colors` admite de 2 a 6 (server.py PaletteIn); en admin/PaletteManager.jsx se elige primero la cantidad y luego cada color; `combo()` arma el degradé para cualquier cantidad.
- Presentación (site/Intro.jsx, primera sección de Home, id `presentacion`): animación SVG con Framer Motion (no es un archivo de video). Líneas, puntos y figuras de arquitectura se dibujan, viajan y giran hasta formar AURELIA; brillo, barrido de luz, partículas; botones "Descubrir" y repetir; respeta prefers-reduced-motion.
- Tests: 13 passed.

## Implemented (2026-12-28, iteración 26) — Menú sobre la presentación
- Nav.jsx: mientras la sección `presentacion` está detrás del menú, el menú es transparente con logo, links y botones en dorado (data-gold); al pasar a la portada o abrir el menú móvil vuelve al fondo marfil. Wordmark acepta `gold`.

## Implemented (2026-12-28, iteración 27) — Presentación completa solo la primera vez
- Intro.jsx: localStorage `aurelia-intro-seen` se marca al terminar la animación completa; en visitas siguientes se muestra la versión breve (solo aparece el nombre, ~2 s). El botón de repetir reproduce la completa. data-mode = full | brief | still.

## Implemented (2026-12-28, iteración 28) — Presentación siempre completa
- A pedido de las dueñas se quitó la versión breve: Intro.jsx reproduce la animación completa cada vez que se abre la página principal (sin localStorage).

## Implemented (2026-12-28, iteración 29) — Borrar servicios
- ServiceManager.jsx: botón rotulado "Borrar servicio" en cada servicio propio; bloque "Servicios del sitio" con "Borrar del sitio" / "Volver a mostrar" para los nueve originales.
- Los originales borrados se guardan en el texto `servicios.ocultos` (ids separados por coma); live.js los excluye de `services` (sección y formulario, renumerados) y expone `allServices` para el panel (QuoteCard sigue mostrando el nombre en pedidos viejos).
- Rótulo por defecto de la sección: "Servicios".

## Implemented (2026-12-28, iteración 30) — Borrar estilos/eventos, orden de servicios, ficha de servicio
- admin/Originals.jsx (compartido): "Borrar del sitio" / "Volver a mostrar" para los originales; textos `servicios.ocultos`, `estilos.ocultos`, `eventos.ocultos`. Estilos y eventos exigen al menos uno visible. Botones rotulados "Borrar ..." en los propios.
- live.js: `events`/`styles`/`services` = visibles; `allEvents`/`allStyles`/`allServices` para el panel (QuoteCard, useCatalog(true)).
- admin/Order.jsx (compartido): orden del catálogo y orden de servicios. API GET/PUT /api/service-order (settings key service_order).
- site/ServiceDetail.jsx: ficha al tocar un servicio (fotos, qué incluye, "Pedir este servicio" -> evento pick-service preselecciona el servicio en el formulario). 18 imágenes IA (`more`) e `includes` en SERVICES; editable: texto `servicio.{id}.incluye`, slots `servicio-{id}-1/2`; servicios propios con campo `includes` (máx. 8) y dos fotos extra.
- Rótulos por defecto sin números: "Tipos de evento", "Catálogo de decoración".

## Implemented (2026-12-28, iteración 31) — Grilla pareja y paquetes de servicios
- Services.jsx: `spansFor(n)` reparte las columnas por posición (filas 4+2, 2+2+2, 2+4, 3+3; resto 6 o 3+3) para que no queden huecos; se quitó `span` de SERVICES.
- Paquetes: colección `packages`, GET /api/packages, PUT/DELETE /api/packages/{id} (admin, mín. 2 servicios, máx. 12, baja lógica); admin/PackageManager.jsx (pestaña "Paquetes"); site/Packages.jsx debajo de la grilla de servicios (solo si hay paquetes con ≥2 servicios visibles). "Pedir este paquete" -> evento pick-package: marca los servicios y guarda `package` (nombre) en el pedido, el mensaje de WhatsApp y QuoteCard.
- Tests: tests/test_packages.py (14 passed).

## Implemented (2026-12-28, iteración 32) — Correcciones de la presentación
- motion.jsx useLenis: `history.scrollRestoration = "manual"` + scrollTo(0,0) al abrir la página principal (al recargar, el navegador restauraba el scroll y la presentación quedaba corrida bajo el menú; reproducido).
- Intro.jsx: el texto del barrido de luz ahora tiene opacidad 0 salvo durante el barrido y la banda se mueve por atributo `x` (attrX), no por transform dentro del clipPath. Causa probable del nombre visible antes de tiempo en celulares (no reproducido: sin navegador de iPhone en el entorno).

## Backlog
- P1: fotos reales de eventos propios y de las dueñas; Instagram y email; nombre definitivo/logo.
- P2: aviso por email de nuevo pedido, exportar CSV, editor de servicios desde el panel.

## Next tasks
- Cargar emails admin, reemplazar fotos de referencia.

## Iteración 32 · Edición total desde el panel (dic 2026)
- Panel > Textos: 258 textos editables agrupados por sección con buscador (menú, marca, presentación, portada, cinta, eventos, servicios, paquetes, catálogo y fichas, paletas, galería, estudio y pasos, cobertura, formulario, pedido enviado, moodboard, pie). Se pueden dejar vacíos (ocultar) y admiten hasta 4000 caracteres. Nombres, apodos y WhatsApp de las dueñas editables (`useOwners`).
- Ítems del menú: etiqueta editable; vacía = se quita del menú.
- Panel > Imágenes y videos: todos los servicios tienen lugar de imagen; nuevos lugares opcionales `presentacion`, `estudio-guada`, `estudio-juli`, `presupuesto`.
- Nombres de eventos/estilos/servicios/paquetes/paletas hasta 120 caracteres.
- Correcciones tras revisión: el inicio no se rompe si no quedan tipos de evento publicados; el logo vuelve al tope de la página.
- Pruebas: pytest 14 passed; verificación en navegador de guardado y reflejo en el sitio (escritorio y 390px).

### Pendiente / backlog (de la revisión iteration_2)
- P1: moodboards guardados usan la imagen original aunque se haya reemplazado; pedidos viejos pierden nombre de paleta/servicio borrado.
- P2: fotos reales ligadas al nombre del evento (se pierden al renombrar); paquete queda asociado si se cambia la selección de servicios; límite de 20 servicios por pedido.
