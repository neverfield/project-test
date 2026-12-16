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

const THEME_CASES = [
  { value: 'DEFAULT-THEME', label: /blue/i },
  { value: 'LIGHT-THEME', label: /light/i },
  { value: 'BLACK-THEME', label: /dark/i },
  { value: 'NATURE-THEME', label: /nature/i }
] as const;

test.describe('Migration parity suite (Milestones 2-5)', () => {
  test('redirects root / to /about and renders primary navigation', async ({
    page
  }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/about$/);
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link', { name: /about/i })).toBeVisible();
    await expect(nav.getByRole('link', { name: /features/i })).toBeVisible();
    await expect(nav.getByRole('link', { name: /examples/i })).toBeVisible();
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
    for (const theme of THEME_CASES) {
      await page.getByRole('combobox', { name: /color theme/i }).click();
      await page.getByRole('option', { name: theme.label }).click();
      await expect(page.locator('[data-theme]')).toHaveAttribute(
        'data-theme',
        theme.value.toLowerCase()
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
    await page.getByRole('combobox', { name: /language/i }).click();
    await page.getByRole('option', { name: /hebrew|עברית/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('combobox', { name: /שפה/i }).click();
    await page.getByRole('option', { name: /اللغة العربية/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('combobox', { name: /اللغة/i }).click();
    await page.getByRole('option', { name: /english/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });
});
