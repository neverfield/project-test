import { expect, test } from '@playwright/test';

const SUBPATH = '/angular-ngrx-material-starter/';

test.describe('Production build smoke harness', () => {
  test('serves the React shell at root / without errors', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { name: 'React Material Starter' })
    ).toBeVisible();
    await expect(page.locator('[data-testid="app-shell"]')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('serves the React shell under /angular-ngrx-material-starter/ subpath', async ({
    page
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    const response = await page.goto(SUBPATH);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { name: 'React Material Starter' })
    ).toBeVisible();
    await expect(page.locator('[data-testid="app-shell"]')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('serves i18n JSON assets at root and subpath', async ({ request }) => {
    const mainRes = await request.get('/assets/i18n/en.json');
    expect(mainRes.status()).toBe(200);
    const mainJson = (await mainRes.json()) as Record<string, string>;
    expect(mainJson['anms.menu.about']).toBe('About');

    const examplesRes = await request.get(
      `${SUBPATH}assets/i18n/examples/en.json`
    );
    expect(examplesRes.status()).toBe(200);
    const examplesJson = (await examplesRes.json()) as Record<string, string>;
    expect(examplesJson['anms.examples.title']).toBe('Examples');
  });

  test('does not include legacy Universal Analytics tracking script', async ({
    page
  }) => {
    await page.goto('/');
    const html = await page.content();
    expect(html).not.toContain('UA-53234284-5');
    expect(html).not.toContain('google-analytics.com');
  });

  test('persists ANMS-SETTINGS and ANMS-AUTH across reload and toggles RTL', async ({
    page
  }) => {
    await page.goto('/settings');
    await page.getByLabel(/color theme/i).click();
    await page.getByRole('option', { name: /dark/i }).click();
    await expect(page.locator('[data-theme]')).toHaveAttribute(
      'data-theme',
      'black-theme'
    );

    await page.getByLabel(/language/i).click();
    await page.getByRole('option', { name: /עברית/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('button', { name: 'התחברות' }).click();

    await page.reload();
    await expect(page.locator('[data-theme]')).toHaveAttribute(
      'data-theme',
      'black-theme'
    );
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const persisted = await page.evaluate(() => ({
      settings: window.localStorage.getItem('ANMS-SETTINGS'),
      auth: window.localStorage.getItem('ANMS-AUTH')
    }));
    expect(persisted.settings).toContain('BLACK-THEME');
    expect(persisted.settings).toContain('"he"');
    expect(persisted.auth).toBe(JSON.stringify({ isAuthenticated: true }));
  });
});
