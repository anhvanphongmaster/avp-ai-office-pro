# AVP AI OFFICE PRO

AI Workforce Platform — desktop-first control center.

## Status

Frontend foundation prototype. The current release contains the app shell, dashboard, workforce map, task center, and execution-center placeholders. It does not yet include a production backend, live AI agents, PC2 runner, database, or 3D office.

## Run locally

Serve this directory with any static HTTP server and open `index.html` through localhost.

## Deployment

GitHub Pages hosts the static frontend through the GitHub Actions workflow in `.github/workflows/pages.yml`. Backend orchestration and the PC2 Local Runner must be deployed separately.

## Interface design system

- The product uses a code-inspired monospace typography system across the entire application.
- Font stack: Cascadia Code, JetBrains Mono, Fira Code, SFMono-Regular, Consolas, Liberation Mono, monospace.
- New screens, dialogs, tables, controls, status labels, and future 3D control overlays must inherit the shared `--font-code` token. Do not introduce isolated sans-serif typography.
- Keep the fixed desktop-style app shell: no page-level scrolling or browser zoom-dependent layout. Each new view must fit its assigned panel and manage its own internal content.
- Dialogs must provide explicit close and cancel controls, support Escape, and close on backdrop click where appropriate. Do not let a form-level `preventDefault()` block cancellation.

