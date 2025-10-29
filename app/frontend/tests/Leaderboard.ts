import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('textbox', { name: 'Email' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('namabhavesh@gmail.com');
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await page.getByRole('textbox', { name: 'Enter OTP' }).click();
  await page.getByRole('textbox', { name: 'Enter OTP' }).fill('401420');
  await page.getByRole('button', { name: 'Verify OTP' }).click();
  await page.getByRole('link', { name: 'Leader Dashboard' }).click();
  await page.getByRole('button', { name: 'Challenge Friend' }).click();
  await expect(page.locator('body')).toContainText('jasonlimjiasheng1');
  await page.getByRole('button', { name: 'Start Daily Challenge' }).click();
});