// Generates data/units.json: two simple, made-up apartments used as the default demo dataset.
// Run: node tools/make_sample.cjs
const fs = require('fs');
const path = require('path');

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const T = 0.2; // wall thickness (m)

function unit(code, W, L, rooms, partitions, windows) {
  const walls = [
    { outer: rect(0, 0, W, L), inner: rect(T, T, W - 2 * T, L - 2 * T) },
    ...partitions.map(([x, y, w, h]) => ({ outer: rect(x, y, w, h), inner: [] })),
  ];
  const glass = windows.map(([x, y, w, h]) => ({ outer: rect(x, y, w, h), inner: [] }));
  const area = Math.round(rooms.reduce((s, r) => s + r[3] * r[4], 0));
  return {
    code, building: code[0], area, view: 'Garden',
    size: [W, L], entrance: [W - 1, 0.1],
    walls, glass, footprint: [{ outer: rect(0, 0, W, L), inner: [] }], extra: [],
    rooms: rooms.map(([name, type, x, y, w, l]) => ({
      name, type, dims: `${w.toFixed(2)} × ${l.toFixed(2)}`, w, l,
      poly: rect(x, y, w, l), anchor: [x + w / 2, y + l / 2],
    })),
  };
}

const units = [
  unit('S1', 10, 12,
    [
      ['Living', 'reception', 0.2, 0.2, 5.6, 6.6],
      ['Kitchen', 'kitchen', 6.0, 0.2, 3.8, 3.6],
      ['Bath', 'bath', 6.0, 4.0, 3.8, 2.8],
      ['Master bedroom', 'master', 0.2, 7.0, 5.6, 4.8],
      ['Bedroom', 'bedroom', 6.0, 7.0, 3.8, 4.8],
    ],
    [[5.8, 0.2, T, 6.6], [6.0, 3.8, 3.8, T], [0.2, 6.8, 9.6, T], [5.8, 7.0, T, 4.8]],
    [[1, -0.05, 3, 0.3], [1, 11.75, 3, 0.3], [6.8, 11.75, 2, 0.3]]),
  unit('S2', 8, 9,
    [
      ['Living', 'living', 0.2, 0.2, 7.6, 4.6],
      ['Bedroom', 'bedroom', 0.2, 5.0, 4.6, 3.8],
      ['Bath', 'bath', 5.0, 5.0, 2.8, 3.8],
    ],
    [[0.2, 4.8, 7.6, T], [4.8, 5.0, T, 3.8]],
    [[1.5, -0.05, 4, 0.3], [1, 8.75, 2.5, 0.3]]),
];

const out = path.join(__dirname, '..', 'data', 'units.json');
fs.writeFileSync(out, JSON.stringify(units, null, 2) + '\n');
console.log(`wrote ${units.length} units to ${out}`);
