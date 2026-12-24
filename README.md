# AVP OFFICE PRO — Rebuilt 3D Office

This repository is a desktop-first 3D architectural workspace. The scene is rebuilt in a dedicated module (`src/office-scene.js`) and does not call the previous room/furniture builders.

## Visible presentation
- Full-screen 3D office only.
- One FPS readout in the upper-right corner.
- The AVP logo is a physical illuminated sign mounted on the central walnut feature wall.
- Office titles, department signs, screen UI, doors, glazing, lights and furnishings are modeled as part of the building, not as web navigation or HUD controls.

## Architectural composition
- Left wing: Creative Studio — idea planning, content/publishing, video production.
- Center: walnut feature wall with illuminated AVP logo, lounge seating and a circular planter/tree.
- Right wing: Operations Center — website administration, omnichannel contact, customer care.
- Six zones arranged as three bays front-to-back in each wing.
- Chamfered foundation, front and side fascia, angled glazed returns, mullioned curtain wall, double entrance doors, canopy, steps and forecourt.
- Workstations include wood desks, legs, monitor bezels and screen textures, keyboards, mice, chairs and task-specific devices.
- Physical room and office signs are attached inside the 3D architecture; there is no separate UI header, toolbar, zoom text, clock or menu.

## Reference blueprint
- [Measured architectural specification](./docs/architecture/reference-layout-v1.md)
- [Master floor-plan diagram](./docs/architecture/reference-layout-v1.svg)

## Rendering
- Three.js and OrbitControls are served from the local `src/vendor` bundle.
- Reusable primitive geometry and cached rounded panels reduce redundant GPU allocations.
- Foliage uses instanced geometry.
- Dynamic shadow maps are disabled; architectural emissive strips and limited practical lights provide the warm lighting.
- Adaptive pixel ratio responds to measured frame time.
- Camera controls are bound to the canvas; page-level zoom gestures are blocked.

## Local run
Serve this directory with a static HTTP server, for example `python -m http.server 8000`, then open `http://localhost:8000`.

## Scope
This is the architectural 3D workspace layer. It does not claim live connections to email, Zalo, Facebook, TikTok, website administration, AI agents or desktop automation.

## Deployment checks
GitHub Actions validates both JavaScript modules, local Three.js assets, the independent office-scene module, six room definitions, the physical central logo and the minimal canvas/FPS-only web shell.