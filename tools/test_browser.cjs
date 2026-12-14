const { spawnSync } = require('node:child_process');
const chromium = require('@sparticuz/chromium').default;
(async () => {
  const executablePath = await chromium.executablePath();
  // Minimal Linux sandboxes may not provide NSS/NSPR. Use the bundled libs.
  const { inflate } = require('@sparticuz/chromium');
  const path = require('node:path');
  const fs = require('node:fs');
  const binaryDir = path.join(path.dirname(require.resolve('@sparticuz/chromium')), '..', 'bin');
  if (process.platform === 'linux' && fs.existsSync(path.join(binaryDir, 'al2023.tar.br'))) {
    const libs = await inflate(path.join(binaryDir, 'al2023.tar.br'));
    process.env.LD_LIBRARY_PATH = path.join(libs, 'lib') + ':' + (process.env.LD_LIBRARY_PATH || '');
  }
  const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'), 'test', ...process.argv.slice(2)], {
    stdio: 'inherit', env: { ...process.env, CHROMIUM_EXECUTABLE_PATH: executablePath }
  });
  process.exitCode = result.status ?? 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
