import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  // Recording...
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Progress Dashboard' }).click();
  await page.getByRole('link', { name: 'Leader Dashboard' }).click();
  await page.getByRole('link', { name: 'Learning Corner' }).click();
  await page.getByRole('link', { name: 'Basics & Etiquette' }).click();
  await page.getByRole('link', { name: 'Playground' }).click();
  await page.getByRole('link', { name: 'Account' }).click();
  await page.getByText('AccountLogout').click();
  await page.getByRole('button', { name: 'Logout' }).first().click();
});