import { test, expect } from '@playwright/test';

// Set NEXT_PUBLIC_TEST_MODE to true for this test run
process.env.NEXT_PUBLIC_TEST_MODE = 'true';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');

  await expect(page.getByText('Family Signs')).toBeVisible();
  await page.getByText('Family Signs').click();
});