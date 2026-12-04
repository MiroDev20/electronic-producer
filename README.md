# DFR · Daniel Ferrer

Demo ficticia del paquete Standard de Custom Link in Bio Websites. Interfaz en inglés. Nombres de lanzamientos y sesiones, retrato y gráficos provisionales creados para este prototipo.

## Abrir y editar

Descomprime el ZIP y abre `index.html` en un navegador. Para probar por HTTP, ejecuta `python -m http.server 8000` desde esta carpeta y abre `http://localhost:8000`. El sitio usa HTML, CSS y JavaScript sin compilación. Las fuentes web requieren conexión y tienen alternativas locales.

Edita `content.js` para actualizar la biografía, los enlaces, lanzamientos, sesiones y el destino del formulario. Consulta el [Client Update Kit](docs/client-update-kit.md) y el vídeo `docs/dfr-content-update.mp4`. Guarda una copia del ZIP antes de los cambios.

Las pistas locales del reproductor también se configuran en `content.js`, mediante `tracks`; sus rutas son relativas a `index.html`. El reproductor funciona al abrir el archivo directamente y no inicia audio al cargar la página; al cambiar de pista, reproduce la selección.

## Publicar

Sube `index.html`, `styles.css`, `content.js`, `main.js` y `assets/` al directorio público de un hosting estático compatible con el uso previsto. Usa HTTPS y sigue los registros DNS indicados por el proveedor. Conserva la marca de demo para este perfil ficticio. Si se aprueba indexar la pieza, retira `noindex` y ajusta canonical, imagen Open Graph absoluta, robots y sitemap según la URL final. Genera el QR PNG/SVG únicamente con esa URL.

Para habilitar contenidos externos o recepción de propuestas, usa destinos autorizados del titular. Revisa privacidad antes de activar analíticas o un servicio de formulario. El prototipo valida los campos localmente y solo muestra controles para medios externos configurados.

Consulta [guía UI y wireframe](docs/ui-style-guide.md) y [QA y entrega](docs/qa-handoff.md).
