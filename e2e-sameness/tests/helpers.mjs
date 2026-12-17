import { expect } from '@playwright/test';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function attachErrorCollectors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  return errors;
}

export async function gotoHome(page) {
  await page.goto('/');
  await expect(page).toHaveURL(/\/about$/);
}

export function getToolbar(page) {
  return page.locator('mat-toolbar, header, [role="banner"]').first();
}

export function getTopNavItem(page, label) {
  return getToolbar(page)
    .locator('button, a')
    .filter({ hasText: new RegExp(`^\\s*${escapeRegex(label)}\\s*$`) })
    .first();
}

export function getExampleTab(page, label) {
  return page
    .locator('nav a, [role="tablist"] a, [role="tab"]')
    .filter({ hasText: new RegExp(`^\\s*${escapeRegex(label)}\\s*$`) })
    .first();
}

export async function navigateToSettings(page) {
  const toolbarSettings = getToolbar(page)
    .locator(
      'a[href$="/settings"], button[routerlink="settings"], [aria-label*="Settings" i], button:has(svg[data-icon="cog"])'
    )
    .first();
  await toolbarSettings.click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole('heading', { level: 1 }).last()).toBeVisible();
}

export async function navigateToExamplesTab(
  page,
  tabLabel,
  urlPattern,
  headingPattern
) {
  if (!page.url().includes('/examples/')) {
    await getTopNavItem(page, 'Examples').click();
    await expect(page).toHaveURL(/\/examples\/todos$/);
  }
  await getExampleTab(page, tabLabel).click();
  await expect(page).toHaveURL(urlPattern);
  if (headingPattern) {
    await expect(
      page.getByRole('heading', { name: headingPattern }).last()
    ).toBeVisible();
  }
}

export async function getSwitchControlByLabel(page, labelText) {
  const named = page.getByRole('switch', {
    name: new RegExp(escapeRegex(labelText), 'i')
  });
  if ((await named.count()) > 0) {
    return named.first();
  }
  return page
    .locator('.icon-form-field, label, [class*="FormControlLabel"]')
    .filter({ hasText: labelText })
    .locator('input[type="checkbox"], [role="switch"]')
    .first();
}

export async function getToolbarBackgroundColor(page) {
  return getToolbar(page).evaluate(
    (el) => getComputedStyle(el).backgroundColor
  );
}

export async function getEffectivePageBackgroundColor(page) {
  return page.evaluate(() => {
    let el = document.querySelector('h1') || document.body;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        return bg;
      }
      el = el.parentElement;
    }
    return getComputedStyle(document.body).backgroundColor;
  });
}

export async function getToolbarPosition(page) {
  return getToolbar(page).evaluate((el) => {
    let current = el;
    for (let depth = 0; depth < 3 && current; depth += 1) {
      const pos = getComputedStyle(current).position;
      if (pos === 'fixed' || pos === 'sticky') {
        return pos;
      }
      current = current.parentElement;
    }
    return getComputedStyle(el).position;
  });
}

export async function readAnmsStorage(page, key) {
  return page.evaluate((storageKey) => {
    const raw = localStorage.getItem(storageKey);
    return raw === null ? null : JSON.parse(raw);
  }, key);
}

export async function waitForAnmsStorage(page, key, predicate) {
  await expect
    .poll(async () => {
      const value = await readAnmsStorage(page, key);
      if (value === null) return false;
      return predicate ? predicate(value) : true;
    })
    .toBe(true);
  return readAnmsStorage(page, key);
}
