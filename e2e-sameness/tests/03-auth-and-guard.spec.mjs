import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  getExampleTab,
  getToolbar,
  getTopNavItem,
  gotoHome,
  waitForAnmsStorage
} from './helpers.mjs';

test.describe('Authentication and Route Guard', () => {
  test('blocks Auth tab when signed out, allows access after Sign in, and redirects to /about on Logout', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);

    // Go to Examples while logged out
    await getTopNavItem(page, 'Examples').click();
    await expect(page).toHaveURL(/\/examples\/todos$/);

    const authTab = getExampleTab(page, 'Auth');
    await expect(authTab).toBeVisible();
    await expect(authTab).toHaveAttribute('aria-disabled', 'true');

    // Sign in
    await getTopNavItem(page, 'Sign in').click();
    const authOn = await waitForAnmsStorage(
      page,
      'ANMS-AUTH',
      (a) => a.isAuthenticated === true
    );
    expect(authOn).toEqual({ isAuthenticated: true });
    await expect(getTopNavItem(page, 'Sign in')).toHaveCount(0);

    // Auth tab is now enabled and renders Authenticated component
    await expect(authTab).not.toHaveAttribute('aria-disabled', 'true');
    await authTab.click();
    await expect(page).toHaveURL(/\/examples\/authenticated$/);
    await expect(page).toHaveTitle('Auth - Angular Ngrx Material Starter');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Authenticated component' })
    ).toBeVisible();
    await expect(
      page.getByText(
        'This component is only accessible for authenticated users'
      )
    ).toBeVisible();

    // Logout from user menu redirects to /about and persists ANMS-AUTH=false
    const userMenuTrigger = getToolbar(page)
      .locator(
        'button[aria-label*="User" i], button[aria-label*="Account" i], button:has(svg[data-icon="user-circle"])'
      )
      .first();
    await userMenuTrigger.click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();

    await expect(page).toHaveURL(/\/about$/);
    const authOff = await waitForAnmsStorage(
      page,
      'ANMS-AUTH',
      (a) => a.isAuthenticated === false
    );
    expect(authOff).toEqual({ isAuthenticated: false });
    await expect(getTopNavItem(page, 'Sign in')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
