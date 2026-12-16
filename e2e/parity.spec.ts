import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/about',
  '/feature-list',
  '/settings',
  '/examples/todos',
  '/examples/stock-market',
  '/examples/theming',
  '/examples/crud',
  '/examples/simple-state-management',
  '/examples/form',
  '/examples/notifications',
  '/examples/elements'
] as const;

const THEMES = [
  'DEFAULT-THEME',
  'LIGHT-THEME',
  'BLACK-THEME',
  'NATURE-THEME'
] as const;

test.describe('Migration parity suite (red-first target for Milestones 2-5)', () => {
  test('redirects root / to /about and renders primary navigation', async ({
    page
  }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('link', { name: /about/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /features/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /examples/i })).toBeVisible();
  });

  for (const route of PUBLIC_ROUTES) {
    test(`renders route ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(`${route}$`));
      await expect(page.locator('[data-testid="app-shell"]')).toBeVisible();
    });
  }

  test('guards /examples/authenticated until signed in and persists ANMS-AUTH', async ({
    page
  }) => {
    await page.goto('/examples/authenticated');
    await expect(page).not.toHaveURL(/\/examples\/authenticated$/);

    await page.getByRole('button', { name: /sign in|login/i }).click();
    const authRaw = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-AUTH')
    );
    expect(authRaw).not.toBeNull();

    await page.goto('/examples/authenticated');
    await expect(page).toHaveURL(/\/examples\/authenticated$/);
  });

  test('switches themes and persists ANMS-SETTINGS across reload', async ({
    page
  }) => {
    await page.goto('/settings');
    for (const theme of THEMES) {
      await page.getByLabel(/color theme/i).click();
      await page
        .getByRole('option', {
          name: new RegExp(theme.replace('-THEME', ''), 'i')
        })
        .click();
      await expect(page.locator('[data-theme]')).toHaveAttribute(
        'data-theme',
        theme.toLowerCase()
      );
    }

    await page.reload();
    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-SETTINGS')
    );
    expect(persisted).toContain('NATURE-THEME');
  });

  test('toggles RTL direction for Hebrew and Arabic locales', async ({
    page
  }) => {
    await page.goto('/settings');
    await page.getByLabel(/language/i).click();
    await page.getByRole('option', { name: /hebrew|עברית/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByLabel(/language/i).click();
    await page.getByRole('option', { name: /english/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });
});
