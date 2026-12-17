import { test, expect } from '@playwright/test';
import {
  attachErrorCollectors,
  gotoHome,
  navigateToExamplesTab,
  waitForAnmsStorage
} from './helpers.mjs';

test.describe(
  'Examples: CRUD Books, Simple State Management, and Reactive Form',
  () => {
    test('CRUD Books supports select, add, edit, delete, URL sync, and ANMS-EXAMPLES.BOOKS persistence', async ({
      page
    }) => {
      const errors = attachErrorCollectors(page);
      await gotoHome(page);
      await navigateToExamplesTab(
        page,
        'CRUD',
        /\/examples\/crud\/?$/,
        /CRUD books/i
      );
      await expect(page).toHaveTitle('CRUD - Angular Ngrx Material Starter');

      // Initial seeded book
      const initialCard = page
        .getByText('Reactive Programming with Angular and ngrx')
        .first();
      await expect(initialCard).toBeVisible();
      await initialCard.click();
      await expect(page).toHaveURL(/\/examples\/crud\/123$/);
      await expect(
        page.getByText('Learn to Harness the Power of Reactive Programming')
      ).toBeVisible();

      // Add a new book
      const addButton = page
        .locator(
          'button[aria-label*="Add" i], button.add, button:has(svg[data-icon="plus"])'
        )
        .first();
      await addButton.click();
      await page.getByLabel(/^Title/).fill('Clean Architecture');
      await page.getByLabel(/^Author/).fill('Robert C. Martin');
      await page
        .getByLabel(/^Description/)
        .fill('A craftsman guide to software structure and design.');
      await page.getByRole('button', { name: 'Save', exact: true }).click();

      await expect(page.getByText('Clean Architecture').first()).toBeVisible();
      const afterAdd = await waitForAnmsStorage(
        page,
        'ANMS-EXAMPLES.BOOKS',
        (b) => b.ids.length === 2
      );
      const addedId = afterAdd.ids.find((id) => id !== '123');
      expect(addedId).toBeTruthy();
      expect(afterAdd.entities[addedId]).toMatchObject({
        title: 'Clean Architecture',
        author: 'Robert C. Martin'
      });
      await expect(page).toHaveURL(new RegExp(`/examples/crud/${addedId}$`));

      // Edit the added book
      const editTrigger = page
        .locator(
          'button[aria-label*="Edit" i], button:has(svg[data-icon="edit"]) svg'
        )
        .first();
      await editTrigger.click();
      await page.getByLabel(/^Title/).fill('Clean Architecture 2nd Ed');
      await page.getByRole('button', { name: 'Save', exact: true }).click();

      await expect(
        page.getByText('Clean Architecture 2nd Ed').first()
      ).toBeVisible();
      await waitForAnmsStorage(
        page,
        'ANMS-EXAMPLES.BOOKS',
        (b) => b.entities[addedId]?.title === 'Clean Architecture 2nd Ed'
      );

      // Delete the added book
      const deleteButton = page
        .locator(
          'button[aria-label*="Delete" i], button:has(svg[data-icon="trash"])'
        )
        .first();
      await deleteButton.click();
      await expect(page.getByText('Clean Architecture 2nd Ed')).toHaveCount(0);
      await waitForAnmsStorage(
        page,
        'ANMS-EXAMPLES.BOOKS',
        (b) => b.ids.length === 1 && b.ids[0] === '123'
      );

      expect(errors).toEqual([]);
    });

    test('Simple State Management supports initial users, validation, add, edit, and delete', async ({
      page
    }) => {
      const errors = attachErrorCollectors(page);
      await gotoHome(page);
      await navigateToExamplesTab(
        page,
        'Simple State Management',
        /\/examples\/simple-state-management$/,
        /Simple state management/i
      );
      await expect(page).toHaveTitle(
        'Simple State Management - Angular Ngrx Material Starter'
      );

      // Initial 3 users
      await expect(page.getByText('Elon Musk')).toBeVisible();
      await expect(page.getByText('@rockets')).toBeVisible();
      await expect(page.getByText('Nassim Taleb')).toBeVisible();
      await expect(page.getByText('Yuval Harari')).toBeVisible();

      // Validation on short username (<5 chars)
      await page.getByLabel(/^Username/).fill('abc');
      await page.getByLabel(/^Name/).fill('Ada');
      await page.getByLabel(/^Surname/).fill('Lovelace');
      await page.getByRole('button', { name: 'Add user', exact: true }).click();
      await expect(
        page.getByText(/Please provide at least 5 characters/i).first()
      ).toBeVisible();

      // Add valid user
      await page.getByLabel(/^Username/).fill('analytical');
      await page.getByLabel(/^Name/).fill('Augusta');
      await page.getByLabel(/^Surname/).fill('Lovelace');
      await page.getByRole('button', { name: 'Add user', exact: true }).click();
      await expect(page.getByText('Augusta Lovelace')).toBeVisible();
      await expect(page.getByText('@analytical')).toBeVisible();

      // Edit newly added user (last card)
      await page
        .getByRole('button', { name: 'Edit', exact: true })
        .last()
        .click();
      await expect(
        page.getByRole('heading', { name: 'Edit existing user' })
      ).toBeVisible();
      await page.getByLabel(/^Name/).fill('AdaByron');
      await page
        .getByRole('button', { name: 'Edit user', exact: true })
        .click();
      await expect(page.getByText('AdaByron Lovelace')).toBeVisible();

      // Delete that user
      await page
        .getByRole('button', { name: 'Delete', exact: true })
        .last()
        .click();
      await expect(page.getByText('AdaByron Lovelace')).toHaveCount(0);

      expect(errors).toEqual([]);
    });

    test('Reactive Form validates, saves, sends gift notification, supports Auto Save, and resets', async ({
      page
    }) => {
      const errors = attachErrorCollectors(page);
      await gotoHome(page);
      await navigateToExamplesTab(
        page,
        'Form',
        /\/examples\/form$/,
        /Reactive form/i
      );
      await expect(page).toHaveTitle('Form - Angular Ngrx Material Starter');

      // Fill valid form values
      await page.getByLabel(/^Username$/).fill('react_migrator');
      await page.getByLabel(/^Password$/).fill('example-pass-123');
      await page.getByLabel(/^E-mail$/).fill('migrator@example.com');
      await page.getByLabel(/^Birthday$/).fill('6/20/1992');
      await page
        .getByLabel(/^Description$/)
        .fill('Testing reactive form parity across Angular and React.');
      await page.getByLabel(/Request a gift/i).check({ force: true });

      // Manual Save persists ANMS-EXAMPLES.FORM
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      const saved = await waitForAnmsStorage(
        page,
        'ANMS-EXAMPLES.FORM',
        (f) => f.form?.username === 'react_migrator'
      );
      expect(saved.form).toMatchObject({
        autosave: false,
        username: 'react_migrator',
        email: 'migrator@example.com',
        requestGift: true
      });

      // Send shows gift notification
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      await expect(page.getByText('Gift sent! : Clap')).toBeVisible();

      // Auto Save disables manual Save and persists changes automatically
      await page.getByLabel(/Auto Save/i).click({ force: true });
      await expect(
        page.getByRole('button', { name: 'Save', exact: true })
      ).toBeDisabled();
      await page.getByLabel(/^Username$/).fill('autosaved_user');
      await waitForAnmsStorage(
        page,
        'ANMS-EXAMPLES.FORM',
        (f) =>
          f.form?.autosave === true && f.form?.username === 'autosaved_user'
      );

      // Reset clears inputs
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await expect(page.getByLabel(/^Username$/)).toHaveValue('');

      expect(errors).toEqual([]);
    });
  }
);
