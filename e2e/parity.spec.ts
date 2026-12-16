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

  test('renders /about hero, getting started, releases, and action links', async ({
    page
  }) => {
    await page.goto('/about');
    await expect(
      page.getByRole('heading', { level: 1, name: /react material starter/i })
    ).toBeVisible();
    await expect(page.getByTestId('about-get-started')).toContainText(
      'npm run dev'
    );
    await expect(page.getByTestId('about-contributors')).toContainText(
      'Contributors'
    );

    const actions = page.getByTestId('about-actions');
    await actions.getByRole('link', { name: /features/i }).click();
    await expect(page).toHaveURL(/\/feature-list$/);

    await page.goto('/about');
    await actions.getByRole('link', { name: /change theme/i }).click();
    await expect(page).toHaveURL(/\/settings$/);
  });

  test('renders /feature-list with all 13 React stack cards and version badges', async ({
    page
  }) => {
    await page.goto('/feature-list');
    await expect(
      page.getByRole('heading', { level: 1, name: /features/i })
    ).toBeVisible();

    const cards = page.locator('[data-testid^="feature-card-"]');
    await expect(cards).toHaveCount(13);
    await expect(page.getByTestId('feature-version-react')).toContainText(
      '19.3.1'
    );
    await expect(page.getByTestId('feature-version-mui')).toContainText(
      '9.6.0'
    );
    await expect(page.getByTestId('feature-version-vite')).toContainText(
      '8.4.4'
    );
    await expect(page.getByTestId('feature-version-playwright')).toContainText(
      '1.66.0'
    );
  });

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

  test('switches themes, toggles settings controls, and persists ANMS-SETTINGS across reload', async ({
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

    await page.getByRole('switch', { name: /auto night mode/i }).click();
    await page.getByRole('switch', { name: /sticky header/i }).click();
    await page.getByRole('switch', { name: /whole page transition/i }).click();
    await page.getByRole('switch', { name: /elements slide up/i }).click();

    await page.reload();
    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-SETTINGS')
    );
    expect(persisted).toContain('NATURE-THEME');
    expect(persisted).toContain('"autoNightMode":true');
    expect(persisted).toContain('"stickyHeader":false');
    expect(persisted).toContain('"pageAnimations":false');
    expect(persisted).toContain('"elementsAnimations":false');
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
