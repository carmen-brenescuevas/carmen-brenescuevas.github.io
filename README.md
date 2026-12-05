# Web de Carmen Brenes-Cuevas

Web académica personal, bilingüe (inglés/español), estática y lista para **GitHub Pages**. Concepto visual: *"From shoreline to abyss"*: la página es una inmersión y cada sección es una zona de profundidad del océano.

- **Contenido** (textos, proyectos, publicaciones, trayectoria, docencia): carpeta `content/`, en archivos JSON.
- **Diseño**: `assets/css/site.css` y `index.html`.
- **Lógica** (idiomas, filtros, accesibilidad, animaciones): `assets/js/site.js`.
- **Normas para agentes de IA**: `AGENTS.md` (empieza aquí), `docs/STYLE_GUIDE.md`, `docs/CONTENT_MODEL.md`, `docs/PROTOCOLS.md`.
- **Lo que falta por rellenar**: `docs/FIRST_FILL.md`.
- **Mensajes listos para pedir cambios a una IA**: `docs/PROMPTS.md`.

## 1. Publicar en GitHub Pages (una sola vez)

1. Crea una cuenta en GitHub si no la tienes.
2. Crea un repositorio nuevo, por ejemplo `carmen-brenes-cuevas` o, para tener la dirección más corta, `‹tu-usuario›.github.io`.
3. Sube todo el contenido de esta carpeta: botón **Add file → Upload files** y arrastra los archivos y carpetas. Incluye los archivos ocultos `.nojekyll` y `.github/`. Si la web de GitHub no los sube, pídeselo a Claude Code.
4. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
5. En 1–2 minutos la web estará en `https://‹tu-usuario›.github.io/‹repositorio›/`.

¿Dominio propio (por ejemplo `carmenbrenes.com`)? Se configura en **Settings → Pages → Custom domain**. Una IA puede guiarte paso a paso.

## 2. Cómo actualizarla

**Opción A — Claude Code (recomendada).** Abre el repositorio con Claude Code y pide el cambio con uno de los mensajes de `docs/PROMPTS.md`. Claude leerá `AGENTS.md`, te hará las preguntas necesarias, validará y publicará.

**Opción B — ChatGPT u otro chat.** Adjunta `AGENTS.md`, `docs/STYLE_GUIDE.md`, `docs/CONTENT_MODEL.md` y el archivo de `content/` que quieras cambiar. Pide el archivo completo actualizado y pégalo en GitHub (ver abajo).

**Editar desde GitHub (sin instalar nada):** abre el archivo en github.com, pulsa el lápiz ✏️, pega el contenido nuevo y pulsa **Commit changes**. En la pestaña **Actions**, un tic verde ✅ significa que el contenido es correcto. Si sale una ✗ roja, copia el mensaje de error y pásaselo a la IA.

## 3. Verla en tu ordenador

Abrir `index.html` con doble clic **no funciona**, porque el navegador bloquea la carga de los archivos de contenido. En la carpeta del proyecto ejecuta:

```
python3 -m http.server 8000
```

y abre http://localhost:8000.

Para comprobar el contenido: `node scripts/validate.mjs`.

## 4. Qué incluye

- Portada con las zonas de profundidad, criaturas animadas, profundímetro y transición de burbujas al cambiar de zona.
- Selector EN/ES, que recuerda la elección. También funciona con `?lang=es` en la dirección.
- Botón de accesibilidad para desactivar animaciones. Se activa solo si el sistema pide "reducir movimiento".
- Proyectos con filtros, páginas de proyecto (`project.html?id=redes`) e ilustraciones animadas.
- Página de publicaciones con buscador y filtros (tema, tipo, año, proyecto), y página de cada publicación con resumen divulgativo, figura opcional, cita para copiar y proyectos relacionados.
- Fuentes alojadas en la propia web (sin Google Fonts, sin cookies, sin seguimiento).

## Licencias

Fuentes Fraunces, Instrument Sans y JetBrains Mono bajo SIL Open Font License (ver `assets/fonts/`). Ilustraciones y textos © Carmen Brenes-Cuevas.
ghg
