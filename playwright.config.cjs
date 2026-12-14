const { defineConfig, devices } = require('@playwright/test');
const chromium = require('@sparticuz/chromium').default;
module.exports = defineConfig({
  testDir: './tests', timeout: 60000, workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    launchOptions: { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: chromium.args.filter(arg => !['--single-process', '--disable-web-security', '--allow-running-insecure-content'].includes(arg)) },
    trace: 'retain-on-failure', screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ],
  webServer: { command: 'python3 -m http.server 3100 --bind 0.0.0.0', url: 'http://127.0.0.1:3100', reuseExistingServer: false }
});
