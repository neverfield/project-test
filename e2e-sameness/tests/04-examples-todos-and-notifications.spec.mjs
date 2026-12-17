import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  getTopNavItem,
  gotoHome,
  navigateToExamplesTab,
  waitForAnmsStorage
} from './helpers.mjs';

test.describe('Examples: Todos and Notifications', () => {
  test('Todos supports add, toggle, filter (Done/Active/All), remove done, notifications, and ANMS-EXAMPLES.TODOS persistence', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);

    await getTopNavItem(page, 'Examples').click();
    await expect(page).toHaveURL(/\/examples\/todos$/);
    await expect(page).toHaveTitle('Todos - Angular Ngrx Material Starter');

    // Initial 3 seeded todos
    await expect(page.getByText('Open Todo list example')).toBeVisible();
    await expect(page.getByText('Check the other examples')).toBeVisible();
    await expect(
      page.getByText('Use Angular ngRx Material Starter in your project')
    ).toBeVisible();
    await expect(page.getByText(/Displaying\s+3\s+todos/i)).toBeVisible();

    // Add a new todo
    const todoInput = page.getByPlaceholder('I am going to...');
    await todoInput.fill('Ship Playwright sameness suite');
    await todoInput.press('Enter');

    await expect(
      page.getByText('Ship Playwright sameness suite', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText(/Ship Playwright sameness suite added/i)
    ).toBeVisible();
    await expect(page.getByText(/Displaying\s+4\s+todos/i)).toBeVisible();

    const afterAdd = await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.TODOS',
      (t) => Array.isArray(t.items) && t.items.length === 4
    );
    expect(afterAdd.items[0]).toMatchObject({
      name: 'Ship Playwright sameness suite',
      done: false
    });
    expect(afterAdd.filter).toBe('ALL');

    // Toggle the new todo to done
    await page
      .getByText('Ship Playwright sameness suite', { exact: true })
      .click();
    await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.TODOS',
      (t) =>
        t.items[0].name === 'Ship Playwright sameness suite' &&
        t.items[0].done === true
    );

    // Filter to Done -> 2 todos
    const filterButton = page
      .locator(
        'button[aria-label*="Filter" i], button.todos-filter, button:has(svg[data-icon="filter"])'
      )
      .first();
    await filterButton.click();
    await page.getByRole('menuitem', { name: 'Done', exact: true }).click();
    await expect(page.getByText(/Displaying\s+2\s+todos/i)).toBeVisible();
    await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.TODOS',
      (t) => t.filter === 'DONE'
    );

    // Filter to Active -> 2 todos
    await filterButton.click();
    await page.getByRole('menuitem', { name: 'Active', exact: true }).click();
    await expect(page.getByText(/Displaying\s+2\s+todos/i)).toBeVisible();
    await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.TODOS',
      (t) => t.filter === 'ACTIVE'
    );

    // Filter back to All -> 4 todos
    await filterButton.click();
    await page.getByRole('menuitem', { name: 'All', exact: true }).click();
    await expect(page.getByText(/Displaying\s+4\s+todos/i)).toBeVisible();

    // Remove done todos -> 2 remaining
    const removeDoneButton = page
      .locator(
        'button[aria-label*="Remove done" i], button:has(svg[data-icon="trash"])'
      )
      .first();
    await removeDoneButton.click();
    await expect(page.getByText('Removed done todos')).toBeVisible();
    await expect(page.getByText(/Displaying\s+2\s+todos/i)).toBeVisible();

    const afterRemove = await waitForAnmsStorage(
      page,
      'ANMS-EXAMPLES.TODOS',
      (t) => t.items.length === 2
    );
    expect(afterRemove.items.every((item) => item.done === false)).toBe(true);

    expect(errors).toEqual([]);
  });

  test('Notifications triggers all 5 severity snackbars and auto-dismisses them', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToExamplesTab(
      page,
      'Notifications',
      /\/examples\/notifications$/,
      /Notifications/i
    );
    await expect(page).toHaveTitle(
      'Notifications - Angular Ngrx Material Starter'
    );

    const severities = [
      { button: 'Default', message: 'Default message' },
      { button: 'Info', message: 'Info message' },
      { button: 'Success', message: 'Success message' },
      { button: 'Warning', message: 'Warning message' },
      { button: 'Error', message: 'Error message' }
    ];

    for (const item of severities) {
      await page
        .getByRole('button', { name: item.button, exact: true })
        .click();
      await expect(page.getByText(item.message, { exact: true })).toBeVisible();
    }

    // Last snackbar (Error, 3000ms) auto-dismisses
    await expect(page.getByText('Error message', { exact: true })).toBeHidden({
      timeout: 6000
    });
    expect(errors).toEqual([]);
  });
});
