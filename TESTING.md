# Testing

```bash
npm ci
npm test
```

- `tools/check_site.py [units.json]` validates the dataset (required fields, unique codes, room polygons) and that local assets referenced by `index.html` exist.
- `tests/*.spec.cjs` run in Playwright against a local static server, on a desktop and a mobile viewport: startup, navigation, overview filters, every unit's geometry, failed-data retry, mobile bottom sheet and gestures, studio lighting and wall cut-aways. They also check there are no external requests and no console errors.
- `tools/test_browser.cjs` uses the bundled `@sparticuz/chromium` so tests run on minimal Linux machines.

Not covered: real phones and Safari.
