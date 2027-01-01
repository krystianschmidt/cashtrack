import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

import type { Page } from '@playwright/test';

import { expectAccessible } from './accessibility';
import { oneTimePassword } from './one-time-password';
import { expect, test } from './test';

const invitation = process.env.INVITATION ?? '';
const username = `jane-${randomUUID().slice(0, 8)}`;
const password = randomUUID();

test('a new user registers, keeps track of money and signs in again', async ({ page, browserErrors }) => {
  const home = page.locator('app-home'); // other tabs show the same transactions
  let key = '';

  await test.step('register', async () => {
    expect(invitation, 'INVITATION contains an unused invitation code').toBeTruthy();
    await page.goto(`/auth/register#${invitation}`);
    await expect(page.getByLabel('Invitation code')).toHaveValue(invitation);
    await expectAccessible(page);
    await page.getByLabel('Name', { exact: true }).fill('Jane');
    await page.getByLabel('Username').fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page.getByRole('heading', { name: 'Set up your second factor' })).toBeVisible();
    await expectAccessible(page);
    key = await page.locator('.code').innerText();
    await page.getByLabel('6-digit code of the app').fill(oneTimePassword(key));
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { name: 'Your recovery code' })).toBeVisible();
    await page.getByRole('button', { name: 'I have saved it' }).click();
    await expect(page.getByText('No transactions in this month.')).toBeVisible();
  });

  await test.step('create a category', async () => {
    await page.getByRole('tab', { name: 'Profile' }).click();
    await page.getByRole('button', { name: 'Categories' }).click();
    await page.getByRole('button', { name: 'Create a category' }).click();
    await page.getByLabel('Name').fill('Food');
    await page.getByRole('radio', { name: 'Fast food' }).check();
    await expectAccessible(page);
    await closeWith(page, 'Save');
    await expect(page.getByText('Food')).toBeVisible();
    await expectAccessible(page);
    await closeWith(page, 'Back');
  });

  await test.step('add an expense and an income', async () => {
    await add(page, 'expense', '12,50', 'Pizza');
    await add(page, 'income', '100', 'Cashback');

    await page.getByRole('tab', { name: 'Home' }).click();
    await expect(home.getByText('€87.50')).toBeVisible();
    await expect(home.getByText('Pizza')).toBeVisible();
    await expectAccessible(page);
  });

  await test.step('exceed a budget', async () => {
    await page.getByRole('tab', { name: 'Budget' }).click();
    await page.getByRole('button', { name: 'Set a budget' }).click();
    const amount = page.getByLabel('Planned expenses per month');
    await expect(amount).toBeDisabled(); // because the category fills in its current budget
    await choose(page, 'Food');
    await amount.fill('10');
    await closeWith(page, 'Save');
    await expect(page.getByText('€12.50 of €10.00')).toBeVisible();
    await expectAccessible(page);

    await page.getByRole('tab', { name: 'Transactions' }).click();
    await page.getByRole('button', { name: 'See your financial report' }).click();
    await expect(page.getByText('Food is over budget')).toBeVisible();
    await expectAccessible(page);
    await closeWith(page, 'Back');
  });

  await test.step('filter the transactions', async () => {
    const transactions = page.locator('app-transactions');
    await page.getByRole('button', { name: 'Filter' }).click();
    await page.getByRole('radio', { name: 'Income' }).check();
    await expectAccessible(page);
    await closeWith(page, 'Apply');
    await expect(transactions.getByText('Cashback')).toBeVisible();
    await expect(transactions.getByText('Pizza')).toBeHidden();
  });

  await test.step('remove a transaction', async () => {
    await page.getByRole('tab', { name: 'Home' }).click();
    await home.getByRole('button', { name: 'Pizza' }).click();
    await expectAccessible(page);
    const remove = page.getByRole('button', { name: 'Remove' });
    await remove.click();
    await closeWith(page, 'Yes');
    await expect(remove).toBeHidden();
    await expect(home.getByText('€87.50')).toBeHidden();
    await expect(home.getByText('Pizza')).toBeHidden();
  });

  await test.step('sign out and in again', async () => {
    await page.getByRole('tab', { name: 'Profile' }).click();
    await page.getByRole('button', { name: 'Log out' }).click();
    await closeWith(page, 'Yes');

    await page.getByLabel('Username').fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByLabel('6-digit code of the app').fill(oneTimePassword(key, 'next'));
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(home.getByText('Cashback')).toBeVisible();
  });

  await test.step('try again after an error', async () => {
    await page.route('/api/**', route => route.abort());
    await home.getByRole('button', { name: 'Previous month' }).click();
    await expect(home.getByText('Your data could not be loaded.')).toBeVisible();
    await expectAccessible(page);
    await expect(home.getByText('Cashback')).toBeHidden();
    for (const error of browserErrors.splice(0)) {
      expect(error).toContain('Failed to load resource');
    }

    await page.unroute('/api/**');
    await home.getByRole('button', { name: 'Try again' }).click();
    await expect(home.getByText('No transactions in this month.')).toBeVisible();
    await home.getByRole('button', { name: 'Next month' }).click();
    await expect(home.getByText('Cashback')).toBeVisible();
  });

  await test.step('export the transactions', async () => {
    await page.getByRole('tab', { name: 'Profile' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export transactions' }).click();
    expect(await readFile(await (await download).path(), 'utf8')).toContain('"Food",100.00,"Cashback"');
  });

  await test.step('change the password', async () => {
    await page.getByRole('button', { name: 'Settings' }).click();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Change your password' }).click();
    await page.getByRole('textbox', { name: 'Current password' }).fill(password);
    await page.getByRole('textbox', { name: 'New password' }).fill(randomUUID());
    await closeWith(page, 'Save');
    await expect(page.getByText('Your new password is saved.')).toBeVisible();
  });

  await test.step('change the language', async () => {
    await page.locator('app-settings ion-select').first().click();
    await page.getByRole('radio', { name: 'Deutsch' }).click();

    await page.getByRole('tab', { name: 'Start' }).click();
    await expect(home.getByText('100,00 €').first()).toBeVisible();
  });
});

async function add(page: Page, type: 'expense' | 'income', amount: string, description: string) {
  await page.getByRole('button', { name: 'Add a transaction' }).click();
  await page.getByRole('button', { name: `Add an ${type}` }).click();
  await page.getByLabel('How much?').fill(amount);
  await choose(page, 'Food');
  await page.getByLabel('Description').fill(description);
  await expectAccessible(page);
  await closeWith(page, 'Save');
}

async function choose(page: Page, category: string) {
  await page.getByText('Select a category').click();
  await page.getByRole('radio', { name: category }).click();
  await closeWith(page, 'OK');
}

/** Waits until the dialog of the button is gone. Whoever goes on while it is still moving is faster than any person. */
async function closeWith(page: Page, label: string) {
  const button = page.getByRole('button', { name: label, exact: true });
  await button.click();
  await expect(button).toBeHidden();
}
