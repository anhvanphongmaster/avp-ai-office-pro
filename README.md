# AVP OFFICE PRO — Full-screen 3D Office

This repository contains a desktop-first Three.js architectural workspace. The visible page is intentionally minimal: the office canvas fills the viewport and the only HUD element is a small FPS indicator in the top-right corner.

## Architectural reference
- [Measured architectural blueprint](./docs/architecture/reference-layout-v1.md)
- [Visual master floor plan](./docs/architecture/reference-layout-v1.svg)

## Current building structure
- One chamfered, single-storey office building with a front-biased elevated/isometric camera.
- Left wing — Creative Studio: idea planning, content/publishing, video production.
- Central lobby: walnut slat feature wall, lounge seating and a circular illuminated planter.
- Right wing — Operations Center: website administration, omnichannel contact, customer care.
- Six primary room zones arranged as three front-to-back bays on each wing.
- Chamfered foundation, angled front returns, glass facade, mullions, front entrance, canopy, steps and warm architectural lighting.

## User interface
- Full-screen 3D canvas.
- Only visible HUD: live FPS value in the top-right.
- No site logo, navigation bar, room-title overlays, camera toolbar, zoom instructions, clock, menus or options.
- Orbit and zoom are performed directly on the 3D canvas; page-level zoom remains blocked.

## Rendering and performance
- Local Three.js r170 bundle and local OrbitControls module.
- Instanced foliage and reusable primitive geometry.
- Adaptive render resolution and quality based on measured frame time.
- Demand-driven rendering: idle scene rendering pauses until the camera or scene changes.
- Dynamic shadow maps remain disabled to avoid excessive GPU cost.

## Run locally
Serve the repository with any static HTTP server, for example:

    python -m http.server 8000

Open http://localhost:8000.

## Scope boundary
This repository revision reconstructs the office architecture and visual navigation. It does not claim live integrations with AI agents, websites, email, Zalo, Facebook, TikTok or desktop automation.

## Deployment
GitHub Actions checks the JavaScript module syntax, bundled libraries, core room definitions, full-screen canvas and FPS HUD before deploying to GitHub Pages.
