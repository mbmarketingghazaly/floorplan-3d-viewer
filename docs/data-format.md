# Unit data format (draft)

`data/units.json` is an array of units. Coordinates are in metres on the plan, origin at the top-left corner of the unit.

```jsonc
{
  "code": "S1",              // unique id, used in the URL (#S1)
  "building": "S",           // used by the overview filter
  "area": 120,               // m², shown in the UI
  "view": "Garden",          // free text
  "size": [10, 12],          // bounding box width × length
  "entrance": [9, 0.1],      // optional [x, y]
  "footprint": [{ "outer": [[x, y], ...], "inner": [] }],
  "walls":     [{ "outer": [...], "inner": [...] }],  // polygons; "inner" is an optional hole
  "glass":     [{ "outer": [...], "inner": [] }],     // windows
  "extra":     [{ "type": "balcony" | "circulation" | "void", "poly": [...] }],
  "rooms": [{
    "name": "Living", "type": "reception",   // type must be a key of config.categories
    "dims": "5.60 × 6.60", "w": 5.6, "l": 6.6,
    "poly": [[x, y], ...], "anchor": [x, y]  // anchor = label position
  }]
}
```
