import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  gotoHome,
  navigateToExamplesTab,
  waitForAnmsStorage
} from './helpers.mjs';

test.describe('Examples: Stock Market, Theming, and Elements', () => {
  test('Stock Market renders initial GOOGL quote, updates on symbol change, and persists ANMS-EXAMPLES.STOCKS', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToExamplesTab(
      page,
      'Stocks',
      /\/examples\/stock-market$/,
      /Stock market/i
    );
    await expect(page).toHaveTitle('Stocks - Angular Ngrx Material Starter');

    // Initial deterministic mock stock
    await expect(page.getByText('GOOGL 124 USD')).toBeVisible();
    await expect(page.getByText('Nasdaq')).toBeVisible();
    await expect(page.getByText('1 (0.81%)')).toBeVisible();

    // Update symbol to AAPL
    const symbolInput = page.getByLabel('Stock symbol');
    await symbolInput.fill('AAPL');
    await symbolInput.dispatchEvent('keyup');

    await expect(page.getByText('AAPL 124 USD')).toBeVisible();
    const persisted = await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.STOCKS',
      (s) => s.symbol === 'AAPL'
    );
    expect(persisted).toEqual({ symbol: 'AAPL' });

    expect(errors).toEqual([]);
  });

  test('Theming scopes accent color to parent heading without leaking into child heading', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToExamplesTab(
      page,
      'Theming',
      /\/examples\/theming$/,
      /Theme scoping with nested components/i
    );
    await expect(page).toHaveTitle('Theming - Angular Ngrx Material Starter');

    const parentHeading = page.getByRole('heading', {
      level: 1,
      name: 'parent works!'
    });
    const childHeading = page.getByRole('heading', {
      level: 1,
      name: /childs h1/i
    });
    await expect(parentHeading).toBeVisible();
    await expect(childHeading).toBeVisible();

    const parentStyle = await parentHeading.evaluate((el) => ({
      color: getComputedStyle(el).color,
      borderColor: getComputedStyle(el.parentElement).borderTopColor
    }));
    const childColor = await childHeading.evaluate(
      (el) => getComputedStyle(el).color
    );

    // Default theme accent is light-blue-500: rgb(3, 169, 244)
    expect(parentStyle.color).toBe('rgb(3, 169, 244)');
    expect(parentStyle.borderColor).toBe('rgb(3, 169, 244)');
    expect(childColor).not.toBe('rgb(3, 169, 244)');

    expect(errors).toEqual([]);
  });

  test('Elements lazy-loads <mwc-button> custom element and increments counter on click', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToExamplesTab(
      page,
      'Elements',
      /\/examples\/elements$/,
      /Angular Elements/i
    );
    await expect(page).toHaveTitle('Elements - Angular Ngrx Material Starter');

    const mwcButton = page.locator('mwc-button');
    await expect(mwcButton).toBeVisible();
    await expect(page.getByText('Counter: 0')).toBeVisible();

    await mwcButton.click();
    await expect(page.getByText('Counter: 1')).toBeVisible();
    await mwcButton.click();
    await expect(page.getByText('Counter: 2')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Elements renders error fallback when <mwc-button> script fails to load', async ({
    page
  }) => {
    await page.route('**/mwc-button*', (route) => route.abort('failed'));
    await gotoHome(page);
    await navigateToExamplesTab(
      page,
      'Elements',
      /\/examples\/elements$/,
      /Angular Elements/i
    );

    await expect(page.getByText('Loading of element failed...')).toBeVisible();
  });
});
