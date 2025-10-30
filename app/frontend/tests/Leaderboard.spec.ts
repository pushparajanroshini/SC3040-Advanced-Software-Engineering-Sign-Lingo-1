import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Leader Dashboard' }).click();
  await page.getByRole('button', { name: 'Challenge Friend' }).click();
  await expect(page.locator('body')).toContainText('jasonlimjiasheng1');
  await page.getByRole('button', { name: 'Start Daily Challenge' }).click();
});