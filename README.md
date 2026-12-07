# joseamaya.github.com

Portafolio personal y decks de charlas de José Miguel Amaya. Sitio estático, sin build ni dependencias: GitHub Pages publica la raíz de `master` tal cual.

**Sitio:** <https://joseamaya.github.io/>

## Preview local

Las páginas usan rutas absolutas (`/images/...`, `/como-deje.../`), así que hay que servir la raíz del repo:

```bash
python3 -m http.server 8000
```

Abrir <http://localhost:8000/>.

## Estructura

- `index.html` + `css/styles.css` + `js/main.js`: portafolio/CV bilingüe (ES/EN) y tema oscuro/claro.
- `js/cv-print.js` + `css/cv-print.css`: CV imprimible en A4.
  - `/?cv` o `/?cv=en`: previsualizar el CV en pantalla.
  - Botón **PDF** o `Ctrl/Cmd + P`: exportar a PDF.
- `favicon.svg`, `robots.txt`, `sitemap.xml`, `404.html`: metadatos y páginas del sitio.
- Decks autocontenidos (Reveal.js, cada uno con su `index.html`, `css/`, `js/`, `assets/` y `vendor/`):
  - `como-deje-de-programar-y-empece-a-orquestar/`
  - `memoria-persistente-chatbots-telegram/`
  - `introduccion-a-langchain/`
  - `agentes-de-ia/`
  - `introduccion-a-fastapi/`
  - `arquitecturas-multitenant-en-python/`
  - `introduccion-a-django-rest-framework/`
  - `introduccion-a-django/`
- `charla-opencode/`: redirección a la charla de opencode.
- `scripts/check_site.py`: chequeo sin dependencias de rutas locales, IDs duplicados, `alt` y `rel` de enlaces externos.

## Exportar un deck a PDF

Abrir el deck con `?print-pdf` y usar **Imprimir → Guardar como PDF**:

```text
https://joseamaya.github.io/introduccion-a-fastapi/?print-pdf
```

## Validar

```bash
python3 scripts/check_site.py
for f in js/*.js */js/*.js; do node --check "$f"; done
```

La GitHub Action `.github/workflows/validate.yml` corre ambos chequeos en cada push y pull request.

## Deploy

Push a `master`. GitHub Pages reconstruye el sitio automáticamente (build legacy desde la raíz).

## Licencia

GPL-3.0, ver [`LICENSE`](LICENSE).
