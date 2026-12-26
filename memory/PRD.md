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

## Backlog
- P0: definir ADMIN_EMAIL (emails de Guada y Juli) para habilitar el panel.
- P1: fotos reales de eventos propios y de las dueñas; Instagram y email; nombre definitivo/logo.
- P2: aviso por email de nuevo pedido, exportar CSV, editor de servicios desde el panel.

## Next tasks
- Cargar emails admin, reemplazar fotos de referencia.
