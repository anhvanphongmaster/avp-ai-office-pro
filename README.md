# AVP OFFICE PRO — AI WORKSPACE

A desktop-first, interactive Three.js canvas recreating the supplied architectural reference: a night-lit, glass-fronted office campus with two wings and a central branded lobby.

## Visual structure

### Shared building
- Single-storey architectural cutaway with a front-facing elevated camera.
- Central lobby with a vertical walnut feature wall, illuminated AVP brand panel, reception counter, lounge seating and circular tree planter.
- Full-width glass entrance, framed facade, entrance canopy, illuminated steps and perimeter planting.
- Rear and side glazing, mullions, structural columns, internal glazed partitions and door openings.

### Office 01 — Creative Studio
1. Idea, research and planning room.
2. Content and scriptwriting room.
3. Video studio with green-screen wall, camera tripod, softboxes and editing desk.
4. Publishing room with a content calendar and channel preview screens.

### Office 02 — Operations Center
1. Website administration with dual workstations and server rack.
2. Email and inbox management with priority and reply-draft screens.
3. Omnichannel contact area for Gmail, Zalo, Facebook and TikTok.
4. Customer relations and CRM support.

## Architectural reference blueprint

Step 1 reference analysis and layout lock:
- [Measured layout and architectural specification](./docs/architecture/reference-layout-v1.md)
- [Visual master plan diagram](./docs/architecture/reference-layout-v1.svg)

The blueprint locks the reference proportions, shared 3D coordinates, six visible work zones, central lobby axis, facade, glazing, doors, lighting, furniture and signage before Step 2 changes the scene geometry.

## 3D construction

- Real-time Three.js scene built from geometry, CanvasTexture display panels and procedural landscaping.
- Locally bundled Three.js r170 and OrbitControls; no runtime dependency on a third-party JavaScript CDN.
- PBR materials for glazing, metal, stone, timber, furniture and plants.
- Warm emissive architectural light strips, screen surfaces and office signage.
- Room selection through raycasting; selecting a room moves the camera to it.
- Navigation between overview, Office 01 and Office 02.
- Camera orbit, optional pan mode, camera zoom buttons and auto-rotate toggle.

## Device behavior

- Desktop is the target device.
- On a portrait phone, the application is replaced with a rotate-to-landscape instruction.
- Page zoom is locked; camera zoom is available only within the 3D canvas and through the camera controls.

## Run locally

Serve the repository with a static HTTP server:

    python -m http.server 8000

Open http://localhost:8000.

## Scope boundary

This revision reconstructs the office architecture and visual navigation. It does not claim that AI agents, website administration, email, Zalo, Facebook, TikTok or PC automation are connected to live services. Those integrations are separate implementation stages.

## Deployment

GitHub Actions validates the module syntax and required local assets before deploying the static application to GitHub Pages.
