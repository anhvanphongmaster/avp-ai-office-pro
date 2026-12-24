# AVP Office Campus

A desktop-first, isometric 3D office building with two separate work areas.

## Building layout

One connected, single-storey architectural cutaway contains:

### Office 01 — Creative Studio
- Idea Lab: research, brainstorming and creative briefs
- Content Room: writing, scripts and editing
- Video Studio: production set, camera, lighting and preview
- Publishing Hub: content calendar and distribution workflow

### Office 02 — Operations Center
- Website Control: website administration and quality checks
- Email Center: inbox triage and reply drafts
- Social Desk: Facebook and TikTok messages/comments
- Zalo Center: Zalo conversations and routing
- Customer Relations: CRM, support and case handling
- Monitoring Room: channel health and operations reporting

The central lobby connects both offices. Interior partitions use low solid walls with glazed upper sections. The front elevation is intentionally cut away so the interior is visible from the default isometric camera.

## Interactions
- Orbit the model by dragging the 3D scene.
- Zoom the camera using the mouse wheel/pinch on the 3D canvas or the camera +/- controls.
- Select a room by clicking its floor or using the room directory.
- Focus the camera on either office or an individual room.
- Toggle room labels and reset the camera to campus overview.
- On phones, portrait mode is replaced by a rotate-to-landscape prompt.

Browser page zoom is disabled through the viewport configuration and gesture/keyboard guards. Camera zoom remains available inside the 3D scene.

## Run locally
Serve the repository with any static HTTP server because the application uses ES modules.

    python -m http.server 8000

Open http://localhost:8000.

## Technical notes
Three.js r170 and OrbitControls are bundled locally in src/vendor. The scene is built from Three.js geometry and canvas-based display textures; it is not a static image. This build is an architectural interface foundation. It does not claim that AI agents, website administration, email, Zalo, Facebook, TikTok or PC automation are connected to live services.

## Deployment
The GitHub Actions workflow in .github/workflows/pages.yml deploys the static application to GitHub Pages on pushes to main.
