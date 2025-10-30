import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/main/progress');
  await page.getByRole('link', { name: 'Account' }).click();
  await page.getByRole('textbox', { name: 'Full Name' }).click();
  await page.getByRole('textbox', { name: 'Full Name' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Full Name' }).fill('B');
  await page.getByRole('textbox', { name: 'Full Name' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Full Name' }).fill('Bhavesh');
  await page.getByRole('textbox', { name: 'Full Name' }).press('Enter');
  await page.getByRole('textbox', { name: 'Learning Goals' }).click();
  await page.getByRole('textbox', { name: 'Learning Goals' }).fill('3');
  await page.getByText('Learning GoalsLearning').click();
  await page.getByRole('button', { name: 'Save Changes' }).click();
  await page.getByRole('button', { name: 'Save Changes' }).click();
  await page.getByRole('link', { name: 'Progress Dashboard' }).click();
  await page.getByRole('link', { name: 'Account' }).click();
});