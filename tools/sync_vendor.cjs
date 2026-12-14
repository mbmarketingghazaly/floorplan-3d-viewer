/* Reproduce the local runtime dependencies after npm ci. No network at runtime. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
function copy(source, destination) {
  fs.mkdirSync(path.dirname(path.join(root, destination)), { recursive: true });
  fs.copyFileSync(path.join(root, source), path.join(root, destination));
}
if (JSON.parse(fs.readFileSync(path.join(root, 'node_modules/three/package.json'), 'utf8')).version !== '0.170.0') throw new Error('Unexpected Three.js version');
copy('node_modules/three/build/three.module.js', 'vendor/three.module.js');
for (const file of ['controls/OrbitControls.js', 'environments/RoomEnvironment.js']) {
  copy('node_modules/three/examples/jsm/' + file, 'vendor/addons/' + file);
}
copy('node_modules/three/LICENSE', 'vendor/THREE-LICENSE.txt');
const fontRoot = 'node_modules/@fontsource-variable/cairo/';
for (const file of fs.readdirSync(path.join(root, fontRoot, 'files'))) {
  if (file.endsWith('.woff2')) copy(fontRoot + 'files/' + file, 'vendor/fonts/' + file);
}
copy(fontRoot + 'LICENSE', 'vendor/fonts/CAIRO-LICENSE.txt');
const css = fs.readFileSync(path.join(root, fontRoot, 'index.css'), 'utf8')
  .replaceAll("'Cairo Variable'", "'Cairo'").replaceAll('./files/', '../vendor/fonts/');
fs.writeFileSync(path.join(root, 'css/fonts.css'), css);
