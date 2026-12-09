// Responsive screenshot capture. Runs ONE page at a time (machine has limited RAM).
//   node scripts/responsive/shots.mjs --out docs/responsive-baseline/before
//   options: --widths 390,1280  --themes light  --only dashboard,tests  --wait 1200
// Needs the dev server running (BASE_URL, default http://localhost:8080) and, for /app pages,
// a session file from login-state.mjs (AUTH_FILE, default .responsive-auth.json).
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROUTES, PARAMS, WIDTHS, THEMES } from './routes.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > -1 ? process.argv[i + 1] : d;
};
const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const AUTH_FILE = process.env.AUTH_FILE || '.responsive-auth.json';
const OUT = arg('out', 'docs/responsive-baseline/shots');
const widths = arg('widths', WIDTHS.join(',')).split(',').map(Number);
const themes = arg('themes', THEMES.join(',')).split(',');
const only = arg('only', '')?.split(',').filter(Boolean);
const settle = Number(arg('wait', 1200));

const haveAuth = existsSync(AUTH_FILE);
if (!haveAuth) console.warn(`No ${AUTH_FILE}: authenticated routes will be skipped (run login-state.mjs).`);

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const skipped = [];
let count = 0;

for (const theme of themes) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 800 : 900 },
      deviceScaleFactor: 1,
      colorScheme: theme,
      storageState: haveAuth ? AUTH_FILE : undefined,
    });
    // next-themes reads this key; make the theme deterministic.
    await context.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch {} }, theme);
    const page = await context.newPage();
    for (const r of ROUTES) {
      if (only.length && !only.includes(r.name)) continue;
      if (r.auth !== false && !haveAuth) { skipped.push(`${r.name} (no auth)`); continue; }
      if (r.needs && !PARAMS[r.needs]) { skipped.push(`${r.name} (set SHOT_* env for ${r.needs})`); continue; }
      const path = r.path.replace(/:(\w+)/g, (_, k) => PARAMS[k]);
      try {
        await page.goto(`${BASE_URL}${path}`, { waitUntil: 'load', timeout: 30000 });
        await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}); // open sockets keep it busy
        await page.waitForTimeout(settle);
        const dir = join(OUT, `${width}-${theme}`);
        mkdirSync(dir, { recursive: true });
        await page.screenshot({ path: join(dir, `${r.name}.png`), fullPage: true });
        count++;
      } catch (e) {
        skipped.push(`${r.name}@${width}-${theme} (${String(e.message).split('\n')[0]})`);
      }
    }
    await context.close(); // free memory before the next viewport
  }
}
await browser.close();
console.log(`Captured ${count} screenshots into ${OUT}`);
if (skipped.length) console.log(`Skipped:\n - ${[...new Set(skipped)].join('\n - ')}`);
