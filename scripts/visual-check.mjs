import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const BASE = 'http://localhost:3000';
const OUT = 'test-results/visual';
const EMAIL = process.env.E2E_LEARNER_EMAIL;
const PASSWORD = process.env.E2E_LEARNER_PASSWORD;
const signedIn = Boolean(EMAIL && PASSWORD);
const THEME = process.env.VISUAL_THEME === 'dark' ? 'dark' : 'light';
const SUFFIX = THEME === 'dark' ? '-dark' : '';

if (!signedIn) {
  console.warn('E2E_LEARNER_EMAIL and E2E_LEARNER_PASSWORD are not set; skipping signed-in captures.');
}

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const results = [];

async function capture(context, name, path, { fullPage = false } = {}) {
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${name}${SUFFIX}.png`, fullPage });
  results.push({ name: `${name}${SUFFIX}`, path, theme: THEME, title: await page.title(), errors });
  await page.close();
}

async function makeContext(options) {
  const context = await browser.newContext({ ...options, colorScheme: THEME });
  if (THEME === 'dark') {
    await context.addInitScript(() => {
      try {
        window.localStorage.setItem('theme', 'dark');
      } catch {
        // Ignore storage failures in non-page contexts.
      }
    });
  }
  return context;
}

const desktop = await makeContext({ viewport: { width: 1440, height: 900 } });
await capture(desktop, 'landing-1440', '/', { fullPage: true });
await capture(desktop, 'login-1440', '/login');
await capture(desktop, 'verify-1440', '/verify/NOT-A-CODE');

if (signedIn) {
  const loginPage = await desktop.newPage();
  await loginPage.goto(`${BASE}/login`, { waitUntil: 'load' });
  await loginPage.fill('#email', EMAIL);
  await loginPage.fill('#password', PASSWORD);
  await loginPage.click('button[type="submit"]');
  await loginPage.waitForURL('**/dashboard');
  await loginPage.close();

  for (const [name, path, fullPage] of [
    ['dashboard-1440', '/dashboard', true],
    ['courses-1440', '/courses', true],
    ['course-1440', '/courses/workplace-communication', true],
    ['flashcards-1440', '/courses/workplace-communication/flashcards', false],
    ['quiz-1440', '/courses/workplace-communication/quiz', false],
    ['matching-1440', '/courses/workplace-communication/matching', false],
    ['crossword-1440', '/courses/workplace-communication/crossword', false],
    ['glossary-1440', '/courses/workplace-communication/glossary', true],
    ['adventure-1440', '/courses/workplace-communication/adventure', false],
    ['certificates-1440', '/certificates', true],
    ['settings-1440', '/settings', true],
    ['admin-1440', '/admin', true],
    ['admin-courses-1440', '/admin/courses', true],
    ['admin-users-1440', '/admin/users', true],
    ['admin-settings-1440', '/admin/settings', true],
  ]) {
    await capture(desktop, name, path, { fullPage });
  }
}

const mobile = await makeContext({ viewport: { width: 390, height: 844 }, isMobile: true });
await capture(mobile, 'landing-390', '/', { fullPage: true });
await capture(mobile, 'login-390', '/login');

if (signedIn) {
  const mobileLogin = await mobile.newPage();
  await mobileLogin.goto(`${BASE}/login`, { waitUntil: 'load' });
  await mobileLogin.fill('#email', EMAIL);
  await mobileLogin.fill('#password', PASSWORD);
  await mobileLogin.click('button[type="submit"]');
  await mobileLogin.waitForURL('**/dashboard');
  await mobileLogin.close();

  for (const [name, path, fullPage] of [
    ['dashboard-390', '/dashboard', true],
    ['courses-390', '/courses', true],
    ['course-390', '/courses/workplace-communication', true],
    ['quiz-390', '/courses/workplace-communication/quiz', false],
    ['verify-390', '/verify/NOT-A-CODE', false],
    ['admin-390', '/admin', true],
    ['admin-courses-390', '/admin/courses', true],
  ]) {
    await capture(mobile, name, path, { fullPage });
  }
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
