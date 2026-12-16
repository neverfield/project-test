import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/about',
  '/feature-list',
  '/settings',
  '/examples/todos',
  '/examples/stock-market',
  '/examples/theming',
  '/examples/crud',
  '/examples/simple-state-management',
  '/examples/form',
  '/examples/notifications',
  '/examples/elements'
] as const;

const THEME_CASES = [
  { value: 'DEFAULT-THEME', label: /blue/i },
  { value: 'LIGHT-THEME', label: /light/i },
  { value: 'BLACK-THEME', label: /dark/i },
  { value: 'NATURE-THEME', label: /nature/i }
] as const;

test.describe('Migration parity suite (Milestones 2-5)', () => {
  test('redirects root / to /about and renders primary navigation', async ({
    page
  }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/about$/);
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link', { name: /about/i })).toBeVisible();
    await expect(nav.getByRole('link', { name: /features/i })).toBeVisible();
    await expect(nav.getByRole('link', { name: /examples/i })).toBeVisible();
  });

  for (const route of PUBLIC_ROUTES) {
    test(`renders route ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(`${route}$`));
      await expect(page.locator('[data-testid="app-shell"]')).toBeVisible();
    });
  }

  test('renders /about hero, getting started, releases, and action links', async ({
    page
  }) => {
    await page.goto('/about');
    await expect(
      page.getByRole('heading', { level: 1, name: /react material starter/i })
    ).toBeVisible();
    await expect(page.getByTestId('about-get-started')).toContainText(
      'npm run dev'
    );
    await expect(page.getByTestId('about-contributors')).toContainText(
      'Contributors'
    );

    const actions = page.getByTestId('about-actions');
    await actions.getByRole('link', { name: /features/i }).click();
    await expect(page).toHaveURL(/\/feature-list$/);

    await page.goto('/about');
    await actions.getByRole('link', { name: /change theme/i }).click();
    await expect(page).toHaveURL(/\/settings$/);
  });

  test('renders /feature-list with all 13 React stack cards and version badges', async ({
    page
  }) => {
    await page.goto('/feature-list');
    await expect(
      page.getByRole('heading', { level: 1, name: /features/i })
    ).toBeVisible();

    const cards = page.locator('[data-testid^="feature-card-"]');
    await expect(cards).toHaveCount(13);
    await expect(page.getByTestId('feature-version-react')).toContainText(
      '19.3.1'
    );
    await expect(page.getByTestId('feature-version-mui')).toContainText(
      '9.6.0'
    );
    await expect(page.getByTestId('feature-version-vite')).toContainText(
      '8.4.4'
    );
    await expect(page.getByTestId('feature-version-playwright')).toContainText(
      '1.66.0'
    );
  });

  test('guards /examples/authenticated until signed in and persists ANMS-AUTH', async ({
    page
  }) => {
    await page.goto('/examples/authenticated');
    await expect(page).not.toHaveURL(/\/examples\/authenticated$/);

    await page.getByRole('button', { name: /sign in|login/i }).click();
    const authRaw = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-AUTH')
    );
    expect(authRaw).not.toBeNull();

    await page.goto('/examples/authenticated');
    await expect(page).toHaveURL(/\/examples\/authenticated$/);
  });

  test('switches themes, toggles settings controls, and persists ANMS-SETTINGS across reload', async ({
    page
  }) => {
    await page.goto('/settings');
    for (const theme of THEME_CASES) {
      await page.getByRole('combobox', { name: /color theme/i }).click();
      await page.getByRole('option', { name: theme.label }).click();
      await expect(page.locator('[data-theme]')).toHaveAttribute(
        'data-theme',
        theme.value.toLowerCase()
      );
    }

    await page.getByRole('switch', { name: /auto night mode/i }).click();
    await page.getByRole('switch', { name: /sticky header/i }).click();
    await page.getByRole('switch', { name: /whole page transition/i }).click();
    await page.getByRole('switch', { name: /elements slide up/i }).click();

    await page.reload();
    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-SETTINGS')
    );
    expect(persisted).toContain('NATURE-THEME');
    expect(persisted).toContain('"autoNightMode":true');
    expect(persisted).toContain('"stickyHeader":false');
    expect(persisted).toContain('"pageAnimations":false');
    expect(persisted).toContain('"elementsAnimations":false');
  });

  test('toggles RTL direction for Hebrew and Arabic locales', async ({
    page
  }) => {
    await page.goto('/settings');
    await page.getByRole('combobox', { name: /language/i }).click();
    await page.getByRole('option', { name: /hebrew|עברית/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('combobox', { name: /שפה/i }).click();
    await page.getByRole('option', { name: /اللغة العربية/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('combobox', { name: /اللغة/i }).click();
    await page.getByRole('option', { name: /english/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('navigates /examples sub-navigation tabs and gates Auth tab on login', async ({
    page
  }) => {
    await page.goto('/examples');
    await expect(page).toHaveURL(/\/examples\/todos$/);

    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(9);
    await expect(page.getByRole('tab', { name: 'Auth' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    await page.getByRole('tab', { name: 'Stocks' }).click();
    await expect(page).toHaveURL(/\/examples\/stock-market$/);

    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page.getByRole('tab', { name: 'Auth' })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  test('manages todos CRUD, filtering, snackbar notifications, and ANMS-EXAMPLES.TODOS persistence', async ({
    page
  }) => {
    await page.goto('/examples/todos');
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
    await expect(page.getByTestId('todos-filter-info')).toContainText(
      'Displaying 3 todos'
    );

    const input = page.getByPlaceholder('I am going to...');
    await input.fill('Port todos example');
    await page.getByRole('button', { name: 'Add new todo' }).click();

    await expect(page.getByTestId('todo-item')).toHaveCount(4);
    await expect(page.getByTestId('todo-item').first()).toContainText(
      'Port todos example'
    );
    await expect(page.getByTestId('notification-snackbar')).toContainText(
      'Port todos example added'
    );

    await page
      .getByTestId('todos-list')
      .getByText('Port todos example')
      .click();
    await expect(page.getByTestId('todos-undo-snackbar')).toContainText(
      'Toggled Port todos example to Done'
    );
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(
      page.getByRole('checkbox', { name: 'Port todos example' })
    ).not.toBeChecked();

    await page.getByTestId('todos-filter-button').click();
    await page.getByTestId('todos-filter-done').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(1);
    await expect(page.getByTestId('todos-filter-info')).toContainText(
      'Displaying one todo'
    );

    await page.getByTestId('todos-filter-button').click();
    await page.getByTestId('todos-filter-active').click();
    await expect(page.getByTestId('todo-item')).toHaveCount(3);

    await page.getByRole('button', { name: 'Remove done todos' }).click();
    await expect(
      page.getByRole('button', { name: 'Remove done todos' })
    ).toBeDisabled();

    await page.reload();
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
    await expect(page.getByTestId('todo-item').first()).toContainText(
      'Port todos example'
    );

    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-EXAMPLES.TODOS')
    );
    expect(persisted).toContain('Port todos example');
    expect(persisted).toContain('"filter":"ACTIVE"');
  });

  test('looks up stock quotes, renders error state, and persists ANMS-EXAMPLES.STOCKS across reload', async ({
    page
  }) => {
    await page.goto('/examples/stock-market');
    await expect(page.getByTestId('stock-title')).toContainText('GOOGL');
    await expect(page.getByTestId('stock-title')).toContainText('124 USD');
    await expect(page.getByTestId('stock-exchange')).toContainText('Nasdaq');

    const input = page.getByTestId('stock-symbol-input');
    await input.fill('');
    await expect(page.getByTestId('stock-error-state')).toContainText(
      'not found'
    );

    await input.fill('NVDA');
    await expect(page.getByTestId('stock-title')).toContainText('NVDA');
    await expect(page.getByTestId('stock-title')).toContainText('124 USD');
    await expect(page.getByTestId('stock-change')).toContainText('1 (0.81%)');

    await page.reload();
    await expect(page.getByTestId('stock-symbol-input')).toHaveValue('NVDA');
    await expect(page.getByTestId('stock-title')).toContainText('NVDA');

    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-EXAMPLES.STOCKS')
    );
    expect(persisted).toBe(JSON.stringify({ symbol: 'NVDA' }));
  });

  test('manages books CRUD on /examples/crud/:id and persists ANMS-EXAMPLES.BOOKS across reload', async ({
    page
  }) => {
    await page.goto('/examples/crud');
    await expect(page.getByTestId('crud-book-card')).toHaveCount(1);

    await page.getByTestId('crud-add-button').click();
    await page.getByTestId('crud-save-button').click();
    await expect(page.getByText('Title is required')).toBeVisible();
    await expect(page.getByText('Author is required')).toBeVisible();

    await page
      .getByTestId('crud-title-input')
      .fill('A Pragmatic React Migration');
    await page.getByTestId('crud-author-input').fill('Ada Lovelace');
    await page
      .getByTestId('crud-description-input')
      .fill('Persisted via Redux Toolkit createEntityAdapter');
    await page.getByTestId('crud-save-button').click();

    await expect(page).toHaveURL(/\/examples\/crud\/.+/);
    await expect(page.getByTestId('crud-book-card')).toHaveCount(2);
    await expect(page.getByTestId('crud-selected-book')).toContainText(
      'A Pragmatic React Migration'
    );
    await expect(page.getByTestId('notification-snackbar')).toContainText(
      'A Pragmatic React Migration'
    );

    await page.reload();
    await expect(page.getByTestId('crud-book-card')).toHaveCount(2);
    await expect(page.getByTestId('crud-selected-book')).toContainText(
      'A Pragmatic React Migration'
    );

    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-EXAMPLES.BOOKS')
    );
    expect(persisted).toContain('A Pragmatic React Migration');

    await page.getByTestId('crud-edit-button').click();
    await page
      .getByTestId('crud-title-input')
      .fill('A Pragmatic React Migration (2nd Ed)');
    await page.getByTestId('crud-save-button').click();
    await expect(page.getByTestId('crud-selected-book')).toContainText(
      'A Pragmatic React Migration (2nd Ed)'
    );

    await page.getByTestId('crud-delete-button').click();
    await expect(page).toHaveURL(/\/examples\/crud$/);
    await expect(page.getByTestId('crud-book-card')).toHaveCount(1);
  });

  test('validates, saves, autosaves, resets, and persists ANMS-EXAMPLES.FORM across reload', async ({
    page
  }) => {
    await page.goto('/examples/form');
    await page.getByTestId('form-send-button').click();
    await expect(page.getByText('Username is required')).toBeVisible();
    await expect(page.getByText('E-mail is required')).toBeVisible();

    await page.getByTestId('form-username-input').fill('alex_dev');
    await page.getByTestId('form-password-input').fill('topsecret');
    await page.getByTestId('form-email-input').fill('alex@example.com');
    await page.getByTestId('form-birthday-input').fill('1994-06-15');
    await page
      .getByTestId('form-description-input')
      .fill('Full reactive form parity verified in Playwright');
    await page.getByRole('checkbox', { name: 'Request a gift.' }).check();
    await page.getByTestId('form-send-button').click();

    await expect(page.getByTestId('notification-snackbar')).toContainText(
      'Gift sent! : Clap'
    );

    await page.reload();
    await expect(page.getByTestId('form-username-input')).toHaveValue(
      'alex_dev'
    );
    await expect(page.getByTestId('form-email-input')).toHaveValue(
      'alex@example.com'
    );
    await expect(page.getByTestId('form-birthday-input')).toHaveValue(
      '1994-06-15'
    );
    await expect(page.getByTestId('form-description-input')).toHaveValue(
      'Full reactive form parity verified in Playwright'
    );

    const persisted = await page.evaluate(() =>
      window.localStorage.getItem('ANMS-EXAMPLES.FORM')
    );
    expect(persisted).toContain('alex_dev');
    expect(persisted).not.toContain('topsecret');

    await page.getByRole('switch', { name: 'Auto Save' }).click();
    await expect(page.getByTestId('form-save-button')).toBeDisabled();

    await page.getByTestId('form-reset-button').click();
    await expect(page.getByTestId('form-username-input')).toHaveValue('');
  });

  test('renders parent/child scoped theming on /examples/theming', async ({
    page
  }) => {
    await page.goto('/examples/theming');
    await expect(page.getByTestId('theming-parent-heading')).toContainText(
      'parent works!'
    );
    await expect(page.getByTestId('theming-child-heading')).toContainText(
      'childs h1'
    );
    await expect(page.getByTestId('theming-child-description')).toContainText(
      'child works!'
    );

    const colors = await page.evaluate(() => {
      const parentH1 = document.querySelector(
        '[data-testid="theming-parent-heading"]'
      );
      const childH1 = document.querySelector(
        '[data-testid="theming-child-heading"]'
      );
      const childH2 = document.querySelector(
        '[data-testid="theming-child-description"]'
      );
      return {
        parentH1: parentH1 ? getComputedStyle(parentH1).color : '',
        childH1: childH1 ? getComputedStyle(childH1).color : '',
        childH2: childH2 ? getComputedStyle(childH2).color : ''
      };
    });
    expect(colors.parentH1).not.toBe(colors.childH1);
    expect(colors.childH2).not.toBe(colors.parentH1);
  });

  test('triggers all 5 snackbar severities on /examples/notifications', async ({
    page
  }) => {
    await page.goto('/examples/notifications');

    const cases = [
      {
        btn: 'notifications-btn-default',
        severity: 'default',
        text: 'Default message'
      },
      {
        btn: 'notifications-btn-info',
        severity: 'info',
        text: 'Info message'
      },
      {
        btn: 'notifications-btn-success',
        severity: 'success',
        text: 'Success message'
      },
      {
        btn: 'notifications-btn-warning',
        severity: 'warning',
        text: 'Warning message'
      },
      {
        btn: 'notifications-btn-error',
        severity: 'error',
        text: 'Error message'
      }
    ] as const;

    for (const item of cases) {
      await page.getByTestId(item.btn).click();
      const snackbar = page.getByTestId('notification-snackbar');
      await expect(snackbar).toBeVisible();
      await expect(snackbar).toHaveAttribute('data-severity', item.severity);
      await expect(snackbar).toContainText(item.text);
    }
  });

  test('manages users via React Context + useReducer on /examples/simple-state-management', async ({
    page
  }) => {
    await page.goto('/examples/simple-state-management');
    await expect(page.getByTestId('ssm-user-card')).toHaveCount(3);

    await page.getByTestId('ssm-username-input').fill('hopper');
    await page.getByTestId('ssm-name-input').fill('Grace');
    await page.getByTestId('ssm-surname-input').fill('Hopper');
    await page.getByTestId('ssm-submit-button').click();

    await expect(page.getByTestId('ssm-user-card')).toHaveCount(4);
    await expect(page.getByTestId('ssm-user-card').nth(3)).toContainText(
      'Grace Hopper'
    );

    await page
      .getByTestId('ssm-user-card')
      .nth(3)
      .getByRole('button', { name: 'Edit user' })
      .click();
    await page.getByTestId('ssm-name-input').fill('Admiral');
    await page.getByTestId('ssm-submit-button').click();
    await expect(page.getByTestId('ssm-user-card').nth(3)).toContainText(
      'Admiral Hopper'
    );

    await page
      .getByTestId('ssm-user-card')
      .nth(3)
      .getByRole('button', { name: /delete/i })
      .click();
    await expect(page.getByTestId('ssm-user-card')).toHaveCount(3);
  });

  test('interacts with the React 19 native custom element on /examples/elements', async ({
    page
  }) => {
    await page.goto('/examples/elements');
    await expect(page.getByTestId('elements-counter')).toContainText(
      'Counter: 0'
    );

    const counterButton = page.getByTestId('elements-counter-button');
    await counterButton.click();
    await counterButton.click();
    await expect(page.getByTestId('elements-counter')).toContainText(
      'Counter: 2'
    );

    await page.getByTestId('elements-reset-button').click();
    await expect(page.getByTestId('elements-counter')).toContainText(
      'Counter: 0'
    );
  });

  test('redirects away from /examples/authenticated immediately on sign out', async ({
    page
  }) => {
    await page.goto('/examples/todos');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await page.getByRole('tab', { name: 'Auth' }).click();
    await expect(page).toHaveURL(/\/examples\/authenticated$/);
    await expect(page.getByTestId('authenticated-page')).toBeVisible();

    await page.getByRole('button', { name: /user menu|account/i }).click();
    await page.getByRole('menuitem', { name: /logout|sign out/i }).click();
    await expect(page).toHaveURL(/\/about$/);
  });
});
