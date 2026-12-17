import { test, expect } from '@playwright/test';
import { attachErrorCollectors, getTopNavItem, gotoHome } from './helpers.mjs';

test.describe('Shell, Navigation, About, and Feature List', () => {
  test('redirects root to /about with expected heading, nav, sections, and footer year', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);

    await expect(page).toHaveTitle('About - Angular Ngrx Material Starter');

    await expect(getTopNavItem(page, 'About')).toBeVisible();
    await expect(getTopNavItem(page, 'Features')).toBeVisible();
    await expect(getTopNavItem(page, 'Examples')).toBeVisible();
    await expect(getTopNavItem(page, 'Sign in')).toBeVisible();

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /Angular NgRx Material Starter/i
      })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Get started' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Get notified about new releases' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Contributors' })
    ).toBeVisible();

    const currentYear = String(new Date().getFullYear());
    await expect(page.locator('.footer, footer').first()).toContainText(
      currentYear
    );
    await expect(page.locator('.footer, footer').first()).toContainText(
      'Tomas Trajan'
    );

    expect(errors).toEqual([]);
  });

  test('About action buttons route to Features, Examples, and Settings', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);

    // Features button -> /feature-list with all 13 feature cards
    await page.getByRole('link', { name: 'Features', exact: true }).click();
    await expect(page).toHaveURL(/\/feature-list$/);
    await expect(page).toHaveTitle('Features - Angular Ngrx Material Starter');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Features' })
    ).toBeVisible();

    const expectedFeatures = [
      'Angular',
      'Angular Material',
      'Angular Cli',
      'NgRx',
      'RxJS',
      'Bootstrap',
      'Typescript',
      'I18n',
      'Font Awesome 5',
      'Cypress',
      'Themes',
      'Lazy loading',
      'Eslint'
    ];
    const mainContent = page.locator('.content, main').first();
    for (const featureName of expectedFeatures) {
      await expect(
        mainContent.getByText(featureName, { exact: false }).first()
      ).toBeVisible();
    }
    expect(await mainContent.getByRole('link', { name: /Docs/i }).count()).toBe(
      13
    );

    // Back to About -> Examples button -> /examples/todos
    await getTopNavItem(page, 'About').click();
    await expect(page).toHaveURL(/\/about$/);
    const examplesAction = mainContent.getByRole('link', {
      name: 'Examples',
      exact: true
    });
    await expect(examplesAction).toHaveCount(1);
    await examplesAction.click();
    await expect(page).toHaveURL(/\/examples\/todos$/);
    await expect(page).toHaveTitle('Todos - Angular Ngrx Material Starter');

    // Back to About -> Change Theme button -> /settings
    await getTopNavItem(page, 'About').click();
    await expect(page).toHaveURL(/\/about$/);
    const changeThemeAction = mainContent.getByRole('link', {
      name: 'Change Theme',
      exact: true
    });
    await expect(changeThemeAction).toHaveCount(1);
    await changeThemeAction.click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle('Settings - Angular Ngrx Material Starter');

    expect(errors).toEqual([]);
  });

  test('mobile viewport opens sidenav drawer and navigates to Settings', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await gotoHome(page);

    const menuButton = page
      .locator('mat-toolbar, header, [role="banner"]')
      .locator(
        'button[aria-label*="Menu" i], button:has(svg[data-icon="bars"])'
      )
      .first();
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const settingsLink = page.getByRole('link', {
      name: 'Settings',
      exact: true
    });
    await expect(settingsLink).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Github', exact: true }).first()
    ).toBeVisible();
    await settingsLink.click();

    await expect(page).toHaveURL(/\/settings$/);
    await expect(page).toHaveTitle('Settings - Angular Ngrx Material Starter');
    expect(errors).toEqual([]);
  });
});
