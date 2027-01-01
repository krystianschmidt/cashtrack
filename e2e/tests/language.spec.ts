import { randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

test.use({ locale: 'de-DE' });

test('the app and the server speak the language of the browser', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Willkommen!' })).toBeVisible();

  await page.getByLabel('Benutzername').fill(randomUUID().slice(0, 20));
  await page.getByRole('textbox', { name: 'Passwort' }).fill('falsch');
  await page.getByRole('button', { name: 'Anmelden' }).click();
  await expect(page.getByRole('alert')).toHaveText('Benutzername oder Passwort ist falsch.');
});
