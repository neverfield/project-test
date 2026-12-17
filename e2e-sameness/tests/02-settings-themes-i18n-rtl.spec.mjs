import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  getEffectivePageBackgroundColor,
  getSwitchControlByLabel,
  getToolbar,
  getToolbarBackgroundColor,
  getToolbarPosition,
  gotoHome,
  navigateToSettings,
  waitForAnmsStorage
} from './helpers.mjs';

const THEME_EXPECTATIONS = [
  { label: 'Light', value: 'LIGHT-THEME', toolbarBg: 'rgb(238, 238, 238)' },
  { label: 'Nature', value: 'NATURE-THEME', toolbarBg: 'rgb(93, 64, 55)' },
  {
    label: 'Dark',
    value: 'BLACK-THEME',
    toolbarBg: 'rgb(97, 97, 97)',
    pageBg: 'rgb(48, 48, 48)'
  },
  { label: 'Blue', value: 'DEFAULT-THEME', toolbarBg: 'rgb(40, 53, 147)' }
];

test.describe('Settings, 4 Themes, Auto Night Mode, i18n, and RTL', () => {
  test('switches all 4 themes, toggles sticky header and animations, and persists ANMS-SETTINGS', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToSettings(page);

    await expect(page).toHaveTitle('Settings - Angular Ngrx Material Starter');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Settings' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'General' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Themes' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Animations' })
    ).toBeVisible();

    // Default Blue theme toolbar background
    await expect
      .poll(() => getToolbarBackgroundColor(page))
      .toBe('rgb(40, 53, 147)');

    // Settings page comboboxes (outside toolbar): [0] language, [1] theme
    const themeCombobox = page
      .locator('.content, main')
      .first()
      .getByRole('combobox')
      .nth(1);

    for (const theme of THEME_EXPECTATIONS) {
      await themeCombobox.click();
      await page
        .getByRole('option', { name: theme.label, exact: true })
        .click();
      await expect
        .poll(() => getToolbarBackgroundColor(page))
        .toBe(theme.toolbarBg);
      if (theme.pageBg) {
        await expect
          .poll(() => getEffectivePageBackgroundColor(page))
          .toBe(theme.pageBg);
      }
      const persisted = await waitForAnmsStorage(
        page,
        'ANMS-SETTINGS',
        (s) => s.theme === theme.value
      );
      expect(persisted).toMatchObject({
        language: 'en',
        theme: theme.value,
        nightTheme: 'BLACK-THEME'
      });
    }

    // Sticky header toggle
    await expect.poll(() => getToolbarPosition(page)).toBe('fixed');
    const stickySwitch = await getSwitchControlByLabel(page, 'Sticky header');
    await stickySwitch.click({ force: true });
    await waitForAnmsStorage(
      page,
      'ANMS-SETTINGS',
      (s) => s.stickyHeader === false
    );
    await expect.poll(() => getToolbarPosition(page)).not.toBe('fixed');

    // Animations toggles
    const pageAnimSwitch = await getSwitchControlByLabel(
      page,
      'Navigation whole page transition'
    );
    await pageAnimSwitch.click({ force: true });
    await waitForAnmsStorage(
      page,
      'ANMS-SETTINGS',
      (s) => s.pageAnimations === false
    );

    const elemAnimSwitch = await getSwitchControlByLabel(
      page,
      'Navigation page elements slide up'
    );
    await elemAnimSwitch.click({ force: true });
    const finalSettings = await waitForAnmsStorage(
      page,
      'ANMS-SETTINGS',
      (s) => s.elementsAnimations === false
    );
    expect(finalSettings).toMatchObject({
      stickyHeader: false,
      pageAnimations: false,
      elementsAnimations: false
    });

    expect(errors).toEqual([]);
  });

  test('applies auto night mode when hour is in 21:00-07:00 window', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await page.addInitScript(() => {
      localStorage.setItem(
        'ANMS-SETTINGS',
        JSON.stringify({
          language: 'en',
          theme: 'DEFAULT-THEME',
          autoNightMode: true,
          nightTheme: 'BLACK-THEME',
          stickyHeader: true,
          pageAnimations: true,
          pageAnimationsDisabled: false,
          elementsAnimations: true,
          hour: 22
        })
      );
    });
    await gotoHome(page);
    await expect
      .poll(() => getToolbarBackgroundColor(page))
      .toBe('rgb(97, 97, 97)');
    await expect
      .poll(() => getEffectivePageBackgroundColor(page))
      .toBe('rgb(48, 48, 48)');
    expect(errors).toEqual([]);
  });

  test('keeps chosen theme when auto night mode is enabled during daytime hours', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await page.addInitScript(() => {
      localStorage.setItem(
        'ANMS-SETTINGS',
        JSON.stringify({
          language: 'en',
          theme: 'DEFAULT-THEME',
          autoNightMode: true,
          nightTheme: 'BLACK-THEME',
          stickyHeader: true,
          pageAnimations: true,
          pageAnimationsDisabled: false,
          elementsAnimations: true,
          hour: 12
        })
      );
    });
    await gotoHome(page);
    await expect
      .poll(() => getToolbarBackgroundColor(page))
      .toBe('rgb(40, 53, 147)');
    expect(errors).toEqual([]);
  });

  test('supports all 9 languages and toggles RTL direction/alignment for Hebrew and Arabic', async ({
    page
  }) => {
    const errors = attachErrorCollectors(page);
    await gotoHome(page);
    await navigateToSettings(page);

    // Verify header language selector lists all 9 locales
    const headerLangSelect = getToolbar(page).getByRole('combobox').first();
    await headerLangSelect.click();
    for (const code of [
      'EN',
      'DE',
      'SK',
      'FR',
      'ES',
      'PT-BR',
      'ZH-CN',
      'HE',
      'AR'
    ]) {
      await expect(
        page.getByRole('option', { name: code, exact: true })
      ).toBeVisible();
    }

    // Switch to German via header selector
    await page.getByRole('option', { name: 'DE', exact: true }).click();
    await expect(page).toHaveTitle(
      'Einstellungen - Angular Ngrx Material Starter'
    );
    await expect(
      page.getByRole('heading', { level: 1, name: 'Einstellungen' })
    ).toBeVisible();
    await waitForAnmsStorage(page, 'ANMS-SETTINGS', (s) => s.language === 'de');

    // Switch to Hebrew -> RTL direction & right text-align
    await headerLangSelect.click();
    await page.getByRole('option', { name: 'HE', exact: true }).click();
    await expect(page).toHaveTitle('הגדרות - Angular Ngrx Material Starter');
    const heHeading = page.getByRole('heading', { level: 1, name: 'הגדרות' });
    await expect(heHeading).toBeVisible();
    await expect
      .poll(() =>
        heHeading.evaluate((el) => ({
          direction: getComputedStyle(el).direction,
          textAlign: getComputedStyle(el).textAlign
        }))
      )
      .toEqual({ direction: 'rtl', textAlign: 'right' });
    await waitForAnmsStorage(page, 'ANMS-SETTINGS', (s) => s.language === 'he');

    // Switch to Arabic -> RTL direction & right text-align
    await headerLangSelect.click();
    await page.getByRole('option', { name: 'AR', exact: true }).click();
    await expect(page).toHaveTitle('إعدادات - Angular Ngrx Material Starter');
    const arHeading = page.getByRole('heading', {
      level: 1,
      name: 'الإعدادات'
    });
    await expect(arHeading).toBeVisible();
    await expect
      .poll(() =>
        arHeading.evaluate((el) => ({
          direction: getComputedStyle(el).direction,
          textAlign: getComputedStyle(el).textAlign
        }))
      )
      .toEqual({ direction: 'rtl', textAlign: 'right' });

    // Switch back to English -> LTR direction & left text-align
    await headerLangSelect.click();
    await page.getByRole('option', { name: 'EN', exact: true }).click();
    const enHeading = page.getByRole('heading', { level: 1, name: 'Settings' });
    await expect(enHeading).toBeVisible();
    await expect
      .poll(() =>
        enHeading.evaluate((el) => ({
          direction: getComputedStyle(el).direction,
          textAlign: getComputedStyle(el).textAlign
        }))
      )
      .toEqual({ direction: 'ltr', textAlign: 'left' });

    expect(errors).toEqual([]);
  });
});
