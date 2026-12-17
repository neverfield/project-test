import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const OUTPUT_PATH = resolve(
  __dirname,
  '../fixtures/anms-localstorage.golden.json'
);

const EXPECTED_KEYS = [
  'ANMS-AUTH',
  'ANMS-SETTINGS',
  'ANMS-EXAMPLES.TODOS',
  'ANMS-EXAMPLES.STOCKS',
  'ANMS-EXAMPLES.BOOKS',
  'ANMS-EXAMPLES.FORM'
];

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 }
  });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto(BASE_URL);
  await page.waitForURL('**/about');

  // 1. Trigger ANMS-AUTH via Sign in
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForFunction(() => Boolean(localStorage.getItem('ANMS-AUTH')));

  // 2. Trigger ANMS-SETTINGS via Settings page (Nature theme + stickyHeader off + autoNightMode off)
  await page.getByRole('link', { name: 'Change Theme' }).click();
  await page.waitForURL('**/settings');
  await page.getByRole('combobox').nth(2).click();
  await page.getByRole('option', { name: 'Nature' }).click();
  await page
    .locator('.icon-form-field')
    .filter({ hasText: 'Sticky header' })
    .getByRole('switch')
    .click({ force: true });
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('ANMS-SETTINGS');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed.theme === 'NATURE-THEME' && parsed.stickyHeader === false;
  });

  // 3. Trigger ANMS-EXAMPLES.TODOS via Examples -> Todos
  await page.getByRole('button', { name: 'Examples', exact: true }).click();
  await page.waitForURL('**/examples/todos');
  const todoInput = page.getByPlaceholder('I am going to...');
  await todoInput.fill('Verify React 19 parity');
  await todoInput.press('Enter');
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('ANMS-EXAMPLES.TODOS');
    return raw && raw.includes('Verify React 19 parity');
  });

  // 4. Trigger ANMS-EXAMPLES.STOCKS via Stocks tab
  await page
    .locator('nav a')
    .filter({ hasText: /^\s*Stocks\s*$/ })
    .click();
  await page.waitForURL('**/examples/stock-market');
  const stockInput = page.getByLabel('Stock symbol');
  await stockInput.waitFor({ state: 'visible' });
  await stockInput.fill('NVDA');
  await stockInput.dispatchEvent('keyup');
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('ANMS-EXAMPLES.STOCKS');
    return raw && JSON.parse(raw).symbol === 'NVDA';
  });

  // 5. Trigger ANMS-EXAMPLES.BOOKS via CRUD tab
  await page
    .locator('nav a')
    .filter({ hasText: /^\s*CRUD\s*$/ })
    .click();
  await page.waitForURL('**/examples/crud/**');
  await page
    .getByRole('heading', { name: /CRUD books/i })
    .waitFor({ state: 'visible' });
  await page.locator('button.add').click();
  await page.getByLabel(/^Title/).fill('Designing Data-Intensive Applications');
  await page.getByLabel(/^Author/).fill('Martin Kleppmann');
  await page
    .getByLabel(/^Description/)
    .fill('The big ideas behind reliable, scalable, and maintainable systems.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('ANMS-EXAMPLES.BOOKS');
    return raw && raw.includes('Martin Kleppmann');
  });

  // 6. Trigger ANMS-EXAMPLES.FORM via Form tab
  await page
    .locator('nav a')
    .filter({ hasText: /^\s*Form\s*$/ })
    .click();
  await page.waitForURL('**/examples/form');
  await page
    .getByRole('heading', { name: /Reactive form/i })
    .waitFor({ state: 'visible' });
  await page.getByLabel(/^Username$/).fill('migration_tester');
  await page.getByLabel(/^Password$/).fill('example-pass-123');
  await page.getByLabel(/^E-mail$/).fill('tester@example.com');
  await page.getByLabel(/^Birthday$/).fill('5/15/1995');
  await page
    .getByLabel(/^Description$/)
    .last()
    .fill('Golden fixture description with more than ten characters.');
  await page.getByLabel(/Request a gift/i).check({ force: true });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('ANMS-EXAMPLES.FORM');
    return raw && raw.includes('migration_tester');
  });

  const captured = await page.evaluate((keys) => {
    const result = {};
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        result[key] = JSON.parse(raw);
      }
    }
    return result;
  }, EXPECTED_KEYS);

  await browser.close();

  if (errors.length > 0) {
    throw new Error(
      `Console/page errors during fixture capture:\n${errors.join('\n')}`
    );
  }

  for (const key of EXPECTED_KEYS) {
    if (!(key in captured)) {
      throw new Error(`Missing expected localStorage key: ${key}`);
    }
  }

  const fixturePayload = {
    meta: {
      source: 'angular-ngrx-material-starter@12.4.0',
      capturedFrom: BASE_URL,
      schemaVersion: 1
    },
    storage: captured
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(
    OUTPUT_PATH,
    `${JSON.stringify(fixturePayload, null, 2)}\n`,
    'utf8'
  );
  console.log(
    `Captured ${Object.keys(captured).length} ANMS-* keys to ${OUTPUT_PATH}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
