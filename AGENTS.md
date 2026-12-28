# Neptune website repository guide

## Source of truth

- Product name: **Neptune**.
- Desktop release version comes from `D:/LTGK-PROJECT/MyGithub/QGIS_Tools/neptune.iss`.
- Website target (verify installer separately): `1.4.7`.
- Desktop capabilities must be verified from code bindings before website copy is changed.
- Keep default HTML, Chinese/English i18n, JSON-LD, web documentation, sitemap and README synchronized.

## Site architecture

- `index.html`: page structure, SEO, JSON-LD and default Chinese content.
- `css/style.css`: all visual styles and responsive breakpoints.
- `js/i18n.js`: bilingual text and weather-model table data.
- `js/main.js`: shared language switching, menu, scroll effects, weather table and extraction-code copying.
- `docs/index.html`: public web documentation at `/docs/`, with default Chinese content.
- `js/docs-i18n.js`: bilingual documentation copy; loaded after `js/i18n.js`.
- `js/docs.js`: documentation directory and active-section navigation.

## Content constraints for 1.4.7

- 7 Ribbon modules plus one AI area sharing the right sidebar with tools.
- 19 configured weather models, not “20+”.
- Mesh generation and center refinement are implemented.
- Coastline drawing, editing, selection, merge and resampling are implemented.
- Standalone bathymetry processing and desktop language switching are reserved, not implemented.
- AI uses DeepSeek through LangChain and exposes 16 allowlisted tools; 14 non-read-only actions require confirmation.
- Six desktop themes are implemented.
- Simulation file preparation is bound to `OneClickDialog`; TPXO data must be supplied separately. The built-in solver runs FVCOM 5 projects; FVCOM 4 requires a matching external solver.
- License remains undecided.

## Release checks

- Validate both i18n dictionaries contain every `data-i18n` key.
- Validate local links and assets.
- Parse every JSON-LD block.
- Search for stale versions and obsolete status claims.
- Confirm the external download link points to the current installer before deployment.
