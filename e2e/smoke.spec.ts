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

  test('renders /about sections and navigates to /feature-list with React stack cards', async ({
    page
  }) => {
    await page.goto('/about');
    await expect(page.getByTestId('about-get-started')).toBeVisible();
    await expect(page.getByTestId('about-follow-releases')).toBeVisible();
    await expect(page.getByTestId('about-contributors')).toBeVisible();

    const releaseImg = page.getByAltText('Release Butler tweet example');
    await expect(releaseImg).toBeVisible();
    const naturalWidth = await releaseImg.evaluate(
      (img: HTMLImageElement) => img.naturalWidth
    );
    expect(naturalWidth).toBeGreaterThan(0);

    await page
      .getByTestId('about-actions')
      .getByRole('link', { name: /features/i })
      .click();
    await expect(page).toHaveURL(/\/feature-list$/);
    await expect(page.getByTestId('feature-card-react')).toBeVisible();
    await expect(page.getByTestId('feature-card-mui')).toBeVisible();
    await expect(page.getByTestId('feature-card-vite')).toBeVisible();
    await expect(page.getByTestId('feature-card-redux-toolkit')).toBeVisible();
  });

  test('persists ANMS-SETTINGS and ANMS-AUTH across reload and toggles RTL and switches', async ({
    page
  }) => {
    await page.goto('/settings');
    await page.getByLabel(/color theme/i).click();
    await page.getByRole('option', { name: /dark/i }).click();
    await expect(page.locator('[data-theme]')).toHaveAttribute(
      'data-theme',
      'black-theme'
    );

    await page.getByRole('switch', { name: /sticky header/i }).click();
    await expect(page.getByTestId('app-shell')).toHaveAttribute(
      'data-sticky-header',
      'false'
    );

    await page.getByRole('switch', { name: /whole page transition/i }).click();
    await page.getByRole('switch', { name: /elements slide up/i }).click();
    await expect(page.locator('[data-route-animations]')).toHaveAttribute(
      'data-route-animations',
      'NONE'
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
    await expect(page.getByTestId('app-shell')).toHaveAttribute(
      'data-sticky-header',
      'false'
    );
    await expect(page.locator('[data-route-animations]')).toHaveAttribute(
      'data-route-animations',
      'NONE'
    );

    const persisted = await page.evaluate(() => ({
      settings: window.localStorage.getItem('ANMS-SETTINGS'),
      auth: window.localStorage.getItem('ANMS-AUTH')
    }));
    expect(persisted.settings).toContain('BLACK-THEME');
    expect(persisted.settings).toContain('"he"');
    expect(persisted.settings).toContain('"stickyHeader":false');
    expect(persisted.settings).toContain('"pageAnimations":false');
    expect(persisted.settings).toContain('"elementsAnimations":false');
    expect(persisted.auth).toBe(JSON.stringify({ isAuthenticated: true }));
  });

  test('runs /examples/todos CRUD and /examples/stock-market lookup with localStorage persistence', async ({
    page
  }) => {
    await page.goto('/examples/todos');
    await expect(page.getByTestId('todos-page')).toBeVisible();

    const todoInput = page.getByPlaceholder('I am going to...');
    await todoInput.fill('Run Playwright smoke');
    await page.getByRole('button', { name: 'Add new todo' }).click();
    await expect(page.getByTestId('todo-item')).toHaveCount(4);
    await expect(page.getByTestId('todo-item').first()).toContainText(
      'Run Playwright smoke'
    );

    await page.getByRole('button', { name: 'Remove done todos' }).click();
    await expect(page.getByTestId('todo-item')).toHaveCount(3);

    await page.reload();
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
    await expect(page.getByTestId('todo-item').first()).toContainText(
      'Run Playwright smoke'
    );

    await page.getByRole('tab', { name: 'Stocks' }).click();
    await expect(page).toHaveURL(/\/examples\/stock-market$/);
    await expect(page.getByTestId('stock-card')).toBeVisible();

    const stockInput = page.getByTestId('stock-symbol-input');
    await stockInput.fill('TSLA');
    await expect(page.getByTestId('stock-title')).toContainText('TSLA');
    await expect(page.getByTestId('stock-exchange')).toContainText('Nasdaq');

    await page.reload();
    await expect(page.getByTestId('stock-symbol-input')).toHaveValue('TSLA');
    await expect(page.getByTestId('stock-title')).toContainText('TSLA');
  });
});
