import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  // Recording...
  await page.goto('http://localhost:3000/main/progress');
  await expect(page.getByRole('button', { name: 'Continue Learning' })).toBeVisible();
  await expect(page.locator('body')).toContainText('Progress Dashboard');
  await page.getByRole('link', { name: 'Playground' }).click();
  await expect(page.getByText('PlaygroundExperiment with AIASL Sign InputCapture or upload an image of an ASL')).toBeVisible();
  await expect(page.locator('body')).toContainText('Playground');
  await expect(page.locator('body')).toContainText('Upload Image');
  await expect(page.locator('body')).toContainText('Enable Webcam');
  await page.getByRole('button', { name: 'Upload Image' }).click();
  await expect(page.locator('body')).toContainText('Analyze ASL Sign');
  await page.getByRole('button', { name: 'Analyze ASL Sign' }).click();
  await page.getByRole('button', { name: 'Remove Image' }).click();
  await page.getByRole('button', { name: 'photo_2025-10-29 21.16.38.jpeg' }).click();
});