# Ayan Cell — Frontend Preview

A single-page 3D anatomy workspace built with React, TypeScript, Vite and Three.js.

## Run locally

```bash
npm install
npm run dev
```

## First-stage scope

- One responsive page.
- Interactive Three.js viewport (orbit + zoom).
- A clearly labelled procedural preview mannequin while the real asset is unavailable.
- Optional GLB replacement at `public/models/human.glb`.

The procedural mannequin is a visual placeholder, not a medically accurate anatomical model. The frontend does not process anatomy data; it only loads and displays a prepared GLB asset.

## Build

```bash
npm run build
```
