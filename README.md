# definitiecatalogus-medemblik
Definitie catalogus binnen het sociaal domein Medemblik
Laatst bijgewerkt: 16 oktober 2026

## Brontabellen
Het tabblad Brontabellen toont de tabellen van MensCentraal en de PDC. De inhoud staat in `bronnen/mc-tabellen.html` en `bronnen/pdc-tabellen.html`. Vervang zo'n bestand om de tabellen bij te werken; de opbouw (zijbalk met `<nav>`, tabellen in `<main>`) moet hetzelfde blijven.

## Openbare data
Het tabblad Openbare data (`/openbare-data`) toont tegels per onderwerp. Een onderwerp opent in een afgeschermd kader (iframe met `sandbox="allow-scripts"`), dat niets van de catalogus kan lezen.

- `openbaar.js` en `openbaar.css`: de tegels, routing (`/openbare-data/bevolking`) en de knop terug.
- `od/bevolking.html`: de rapportage Bevolking. Cijfers, lettertype en foto's zitten in het bestand zelf; een Content-Security-Policy verbiedt elke verbinding naar buiten.
- `od/weiland.webp`: de foto bovenaan het tabblad en op Home.

Een nieuw onderwerp: zet de pagina in `od/`, voeg hem toe aan `OD_PAGINA` en zet `open:true` bij het onderwerp in `OD_ONDERWERPEN` (beide in `openbaar.js`). Later komen de cijfers uit Google Sheets in plaats van uit het bestand zelf.
