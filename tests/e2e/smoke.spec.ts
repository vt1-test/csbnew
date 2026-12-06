import { expect, test } from '@playwright/test';

test.describe('public pages', () => {
  test('landing page presents the product', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Learn the vocabulary');
    await expect(page.getByRole('link', { name: 'Get started' }).first()).toBeVisible();
  });

  test('unknown verification code shows a clear result', async ({ page }) => {
    await page.goto('/verify/000000000000');
    await expect(page.getByRole('heading', { name: 'Certificate not found' })).toBeVisible();
  });

  test('login page renders the form', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in to SkillForge' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
  });
});

test.describe('authenticated learner', () => {
  const email = process.env.E2E_LEARNER_EMAIL;
  const password = process.env.E2E_LEARNER_PASSWORD;

  test.skip(!email || !password, 'Set E2E_LEARNER_EMAIL and E2E_LEARNER_PASSWORD to run signed-in tests.');

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Password').fill(password!);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForURL('**/dashboard');
  });

  test('dashboard and seeded course are reachable', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome back');
    await page.goto('/courses');
    await expect(page.getByRole('heading', { name: 'Courses', exact: true })).toBeVisible();
    await page.getByRole('link', { name: /Open course|Continue/ }).first().click();
    await expect(page.getByRole('heading', { name: 'Activities' })).toBeVisible();
  });

  test('flash cards reveal a definition and record a result', async ({ page }) => {
    await page.goto('/courses/workplace-communication/flashcards');
    await expect(page.getByRole('heading', { name: 'Flash Cards' })).toBeVisible();

    const card = page.getByRole('button', { name: /Show definition|Show term/ });
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');

    // Mark every card as known; the final card submits the attempt.
    const done = page.getByText('Deck complete');
    for (let i = 0; i < 60; i += 1) {
      if (await done.isVisible().catch(() => false)) break;
      const gotIt = page.getByRole('button', { name: 'Got it' });
      if ((await gotIt.count()) === 0) break;
      await gotIt.click();
    }

    await expect(page.getByText('Deck complete')).toBeVisible();
    await expect(page.getByText(/Score 100%/)).toBeVisible();
    await expect(page.getByText(/Passed\. Progress saved\.|Attempt saved\./)).toBeVisible();
  });
});
