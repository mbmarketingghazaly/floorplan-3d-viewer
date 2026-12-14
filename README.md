# Floorplan 3D Viewer

An open-source, browser-based 3D viewer for apartment and real-estate floor plans. Give it a JSON file describing each unit's walls, windows and rooms, and it renders an interactive 3D model that buyers can rotate, explore room by room and walk through, on desktop and mobile.

**Live demo:** https://mbmarketingghazaly.github.io/floorplan-3d-viewer/

Built with [Three.js](https://threejs.org/). Static files only: no build step, no backend, no CDN at runtime.

> **Status:** early. The viewer was first built for a single real-estate project and is now being generalised into a reusable tool. Expect breaking changes to the data format before 1.0. Feedback and issues are welcome.

## Features

- Isometric, plan (top-down) and first-person walk-through modes
- "Smart walls": walls nearest the camera are cut away so the interior stays visible while you orbit
- Room labels with dimensions, colour-coded room categories, highlight a room on tap
- Overview grid of all units with filters and side-by-side comparison
- Mobile-first controls: bottom sheet for unit details, touch gestures, safe-area aware
- Optional WhatsApp "ask about this unit" button per unit
- PNG screenshot export
- Arabic / RTL interface out of the box

## Quick start

```bash
git clone https://github.com/mbmarketingghazaly/floorplan-3d-viewer.git
cd floorplan-3d-viewer
python3 -m http.server 3000
# open http://localhost:3000/#S1
```

Any static host works (GitHub Pages, Vercel, Netlify, S3).

## Use it for your own project

1. Describe your units in `data/units.json` (see [the data format](docs/data-format.md); `tools/make_sample.cjs` shows how the demo data is generated).
2. Edit `config.js`: project name, company, WhatsApp number, colours, room categories and labels.
3. Validate: `python3 tools/check_site.py`.
4. Deploy the folder to any static host.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | Page markup and import map |
| `boot.js` | Startup checks (WebGL 2), loading screen, error and retry handling |
| `config.js` | Branding, contact and viewer settings |
| `src/viewer.js` | Scene, geometry, camera modes and UI |
| `studio.js` | Studio lighting, materials, wall cut-aways, camera reset |
| `mobile.js` | Mobile tools menu, bottom sheet and gestures |
| `css/` | Styles |
| `data/units.json` | Unit dataset (demo: two made-up apartments) |
| `vendor/` | Three.js 0.170.0 and the Cairo font, with their licences |
| `tests/`, `tools/` | Playwright tests, dataset validator, vendor sync |

## Development

```bash
npm ci
npm test              # dataset check + browser tests (Playwright)
npm run vendor:sync   # re-copy Three.js and the font from node_modules
```

See [TESTING.md](TESTING.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- [ ] Document and version the unit data format (JSON Schema)
- [ ] Converter from common plan sources (DXF / SVG) to `units.json`
- [ ] English UI and pluggable translations
- [ ] Split `src/viewer.js` into smaller modules (scene, geometry, UI)
- [ ] Furniture and finish presets
- [ ] Embeddable `<floorplan-viewer>` web component

## License

[MIT](LICENSE). Bundled third-party code keeps its own licence (see `vendor/`).
