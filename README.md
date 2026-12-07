# WhatIf Studio

Eigenes Video-Studio für WhatIf Xplained: Low-Poly-3D-Simulationen, komplett selbst gerendert.

- `renderer/engine.html` – Render-Engine (WebGL2, keine externen Bibliotheken)
- `renderer/render.js` – rendert einen Bauplan (`jobs/<id>.json`) zu MP4 mit Ton
- `.github/workflows/render.yml` – Rendern auf GitHub Actions, Ergebnis als Release `job-<id>`

Gesteuert wird alles von n8n.
