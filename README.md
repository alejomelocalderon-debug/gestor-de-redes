# Revuelo

Página para planear, programar y medir las redes sociales de varios proyectos, sin servicios de pago.

- **La página** es estática (GitHub Pages): `index.html`, `app.css`, `app.js`, `vida.js` (íconos de redes, fotos y animaciones) y `revuelo.js` (la escena 3D del inicio). No contiene claves ni publicaciones.
- **El motor** (`motor.txt`, con los permisos de `motor-permisos.json`) se instala una vez en Google Apps Script, en la cuenta de Google de quien la usa. Guarda los datos en su Drive, guarda los permisos de las redes y publica cada cinco minutos lo que ya cumplió su hora.
- La página y el motor se reconocen por una clave que se crea en el navegador. Nunca la subas a este repositorio.

Publica sola en Instagram, Facebook, YouTube y LinkedIn (perfil personal y, cuando LinkedIn lo apruebe, páginas de empresa), y en TikTok y X con el plan gratis de Buffer (tres cuentas en total). En las demás redes ayuda a publicar a mano. Un Instagram profesional también se conecta sin página de Facebook. Los pasos para conectar están en la sección «Conexiones» de la página.


## Diseño

- `fotos/`: imágenes con licencia CC BY 2.0. Sus autores están en `creditos.html`. Las letras de `letras/` son Anybody y Onest, con licencia OFL.
- `revuelo.js` se genera desde `fuente/revuelo.mjs` con three 0.180.0: `esbuild fuente/revuelo.mjs --bundle --minify --charset=utf8 --outfile=revuelo.js`. Si el navegador no tiene 3D, el inicio muestra las fotos en una lista normal.
- Hay tres mundos con los mismos perfiles: tarjetas, planetas y muñecos (`fuente/tarjetas.mjs`, `orbita.mjs` y `parche.mjs`). Cada carga trae uno distinto al anterior, y el botón del planeta los cambia. Sus colores están al final de `app.css`. Las letras Unbounded y Rubik también tienen licencia OFL.
- `img/` guarda el símbolo oficial de KUNA Medios para el sello del pie. Se usa tal cual, sin cambiarle color ni forma.
- Carga: primero se ve la página y después se pide `revuelo.js`, solo si se abre el inicio. Con el motor encendido, el navegador guarda una copia de los datos (`gr:copia`), abre con ella y se pone al día por detrás.
