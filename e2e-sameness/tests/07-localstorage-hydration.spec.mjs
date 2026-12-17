import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  getExampleTab,
  getToolbarBackgroundColor,
  getToolbarPosition,
  getTopNavItem,
  gotoHome,
  navigateToExamplesTab
} from './helpers.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GOLDEN_FIXTURE_PATH = resolve(
  __dirname,
  '../fixtures/anms-localstorage.golden.json'
);
const GOLDEN_FIXTURE = JSON.parse(readFileSync(GOLDEN_FIXTURE_PATH, 'utf8'));

const EXPECTED_KEYS = [
  'ANMS-AUTH',
  'ANMS-SETTINGS',
  'ANMS-EXAMPLES.TODOS',
  'ANMS-EXAMPLES.STOCKS',
  'ANMS-EXAMPLES.BOOKS',
  'ANMS-EXAMPLES.FORM'
];

test.describe('Golden ANMS-* localStorage Fixture Hydration', () => {
  test('golden fixture contains all 6 ANMS-* keys captured from Angular 12', () => {
    expect(GOLDEN_FIXTURE.meta.source).toBe(
      'angular-ngrx-material-starter@12.4.0'
    );
    for (const key of EXPECTED_KEYS) {
      expect(GOLDEN_FIXTURE.storage).toHaveProperty([key]);
    }
    expect(GOLDEN_FIXTURE.storage['ANMS-AUTH']).toEqual({
      isAuthenticated: true
    });
    expect(GOLDEN_FIXTURE.storage['ANMS-SETTINGS']).toMatchObject({
      theme: 'NATURE-THEME',
      stickyHeader: false
    });
    expect(GOLDEN_FIXTURE.storage['ANMS-EXAMPLES.STOCKS']).toEqual({
      symbol: 'NVDA'
    });
  });

  test('hydrates all 6 Angular-captured ANMS-* localStorage keys cleanly on boot', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await page.addInitScript((storageMap) => {
      for (const [key, value] of Object.entries(storageMap)) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    }, GOLDEN_FIXTURE.storage);

    await gotoHome(page);

    // 1. ANMS-SETTINGS hydrated -> NATURE-THEME (rgb(93, 64, 55)) and stickyHeader=false
    await expect
      .poll(() => getToolbarBackgroundColor(page))
      .toBe('rgb(93, 64, 55)');
    await expect.poll(() => getToolbarPosition(page)).not.toBe('fixed');

    // 2. ANMS-AUTH hydrated -> signed in, Auth tab enabled
    await expect(getTopNavItem(page, 'Sign in')).toHaveCount(0);
    await getTopNavItem(page, 'Examples').click();
    await expect(page).toHaveURL(/\/examples\/todos$/);
    await expect(getExampleTab(page, 'Auth')).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );

    // 3. ANMS-EXAMPLES.TODOS hydrated -> custom golden todo visible
    await expect(page.getByText('Verify React 19 parity')).toBeVisible();
    await expect(page.getByText(/Displaying\s+4\s+todos/i)).toBeVisible();

    // 4. ANMS-EXAMPLES.STOCKS hydrated -> NVDA visible
    await navigateToExamplesTab(
      page,
      'Stocks',
      /\/examples\/stock-market$/,
      /Stock market/i
    );
    await expect(page.getByLabel('Stock symbol')).toHaveValue('NVDA');
    await expect(page.getByText('NVDA 124 USD')).toBeVisible();

    // 5. ANMS-EXAMPLES.BOOKS hydrated -> golden book visible
    await navigateToExamplesTab(
      page,
      'CRUD',
      /\/examples\/crud\/?$/,
      /CRUD books/i
    );
    await expect(
      page.getByText('Designing Data-Intensive Applications').first()
    ).toBeVisible();
    await expect(page.getByText('Martin Kleppmann').first()).toBeVisible();

    // 6. ANMS-EXAMPLES.FORM hydrated -> golden form fields populated
    await navigateToExamplesTab(
      page,
      'Form',
      /\/examples\/form$/,
      /Reactive form/i
    );
    await expect(page.getByLabel(/^Username$/)).toHaveValue('migration_tester');
    await expect(page.getByLabel(/^E-mail$/)).toHaveValue('tester@example.com');
    await expect(
      page.getByRole('textbox', { name: 'Description' })
    ).toHaveValue('Golden fixture description with more than ten characters.');
    await expect(page.getByLabel(/Request a gift/i)).toBeChecked();

    // Authenticated route accessible from hydrated auth state
    await navigateToExamplesTab(
      page,
      'Auth',
      /\/examples\/authenticated$/,
      /Authenticated component/i
    );

    expect(errors).toEqual([]);
  });
});
