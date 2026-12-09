// Opens a visible browser so YOU log in. Saves the session to .responsive-auth.json (git-ignored).
// No credentials are read or typed by this script.
//   node scripts/responsive/login-state.mjs            (BASE_URL defaults to http://localhost:8080)
import { chromium } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const OUT = process.env.AUTH_FILE || '.responsive-auth.json';

const browser = await chromium.launch({ headless: false, channel: process.env.PW_CHANNEL || undefined });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
await page.goto(`${BASE_URL}/app/login`);
console.log('Log in in the opened window. Waiting up to 5 minutes for /app/dashboard or /app/onboarding...');
await page.waitForURL(/\/app\/(dashboard|onboarding)/, { timeout: 5 * 60 * 1000 });
await context.storageState({ path: OUT });
console.log(`Saved session to ${OUT}`);
await browser.close();
