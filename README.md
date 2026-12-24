# AVP Office Campus

A new interactive isometric 3D foundation for two connected offices.

## Office 01 — Creative Studio
- Idea and research room
- Content and scriptwriting room
- AI video and editing studio
- Publishing and scheduling room
- Performance analytics room
- Creative review and handoff room

## Office 02 — Operations Center
- Website administration
- Email center
- Facebook and TikTok social inbox
- Zalo center
- Customer relations
- Monitoring and reports

## Current implementation
- Three.js real-time 3D scene, built from 3D geometry rather than a static background image.
- Isometric-style perspective with orbit, zoom, and reset camera controls.
- Selectable rooms with contextual detail panels.
- Office navigation, room labels, furniture, partitions, glass perimeter, signage, plants, and staff figures.
- GitHub Pages deployment through the retained Actions workflow.

## Run locally
Serve this directory with a static HTTP server because the app uses ES modules.
Command: python -m http.server 8000
Open: http://localhost:8000

## Technical scope
Three.js r170 and OrbitControls are bundled locally under `src/vendor`, so rendering does not depend on a third-party JavaScript CDN at runtime. No bundler is required. This build does not claim that AI agents, databases, email, social integrations, website administration, or PC automation are connected. Room descriptions document the intended responsibilities; future live services should be integrated as separate backend and execution components.

## Deployment
Every push to main triggers .github/workflows/pages.yml.
