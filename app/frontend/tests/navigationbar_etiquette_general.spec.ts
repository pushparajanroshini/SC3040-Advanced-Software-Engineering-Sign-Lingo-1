import { test, expect } from '@playwright/test';

// Helper: click an element and wait for the popup, then close it so the main test can continue
async function clickAndClosePopup(page: any, clickAction: () => Promise<void>) {
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    clickAction(),
  ]);
  try {
    await popup.waitForLoadState();
  } catch (e) {
    // ignore load errors, still attempt to close
  }
  await popup.close();
}

test('test', async ({ page }) => {
  // ensure the app is ready before interacting
  await page.goto('http://localhost:3000/main/progress', { waitUntil: 'networkidle' });
  // wait for the Leader Dashboard link to appear before clicking
  const leaderLink = page.getByRole('link', { name: 'Leader Dashboard' });
  await expect(leaderLink).toBeVisible({ timeout: 10000 });
  await leaderLink.click();
  await page.getByRole('link', { name: 'Learning Corner' }).click();
  await page.getByRole('link', { name: 'Basics & Etiquette' }).click();
  await page.getByRole('link', { name: 'Playground' }).click();
  await page.getByRole('link', { name: 'Account' }).click();
  await page.getByRole('link', { name: 'Progress Dashboard' }).click();
  await page.getByRole('button', { name: 'Continue Learning' }).click();
  await page.getByRole('link', { name: 'Leader Dashboard' }).click();
  await page.getByRole('button', { name: 'Challenge Friend' }).click();
  await page.getByRole('button', { name: 'Start Daily Challenge' }).click();
  await page.getByRole('link', { name: 'Learning Corner' }).click();
  await page.getByRole('button', { name: 'Continue Learning' }).click();
  await page.getByRole('link', { name: 'Learning Corner' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.getByText('T').nth(5).click();
  await page.getByText('T').nth(5).click();
  await page.getByText('U').nth(4).click();
  await page.getByText('U').nth(4).click();
  await page.getByRole('link', { name: 'Learning Corner' }).click();
  await page.getByRole('link', { name: 'Basics & Etiquette' }).click();
  await page.getByText('Hand PositioningKeep your').click();
  await page.getByRole('button', { name: 'Deaf Culture Respect' }).click();
  await page.getByRole('button', { name: 'Deaf Culture Respect' }).click();
  await page.getByRole('button', { name: 'Communication Guidelines' }).click();
  await page.getByRole('button', { name: 'Social Etiquette' }).click();
  await clickAndClosePopup(page, () => page.getByRole('link').filter({ hasText: /^$/ }).nth(1).click());
  await clickAndClosePopup(page, () => page.getByRole('link').filter({ hasText: /^$/ }).nth(2).click());
  await clickAndClosePopup(page, () => page.getByRole('link').filter({ hasText: /^$/ }).nth(3).click());
  await clickAndClosePopup(page, () => page.getByRole('link').filter({ hasText: /^$/ }).nth(4).click());
  await clickAndClosePopup(page, () => page.getByRole('link').filter({ hasText: /^$/ }).nth(5).click());
  await clickAndClosePopup(page, () => page.locator('.m_96bdd299.mantine-Grid-col.__m__-_r_2j4_ > .m_e615b15f > div > .m_6d731127 > div:nth-child(3) > .m_4081bf90 > .mantine-focus-auto.m_849cf0da').click());
  // this locator click does not open a popup, it's safe to click directly
  await page.locator('.m_96bdd299.mantine-Grid-col.__m__-_r_2ju_ > .m_e615b15f > div > .m_6d731127 > div > .m_4081bf90 > .mantine-focus-auto.m_849cf0da').first().click();
  await clickAndClosePopup(page, () => page.locator('.m_96bdd299.mantine-Grid-col.__m__-_r_2ju_ > .m_e615b15f > div > .m_6d731127 > div:nth-child(2) > .m_4081bf90 > .mantine-focus-auto.m_849cf0da').click());
  await page.locator('.m_96bdd299.mantine-Grid-col.__m__-_r_2ju_ > .m_e615b15f > div > .m_6d731127 > div:nth-child(3) > .m_4081bf90 > .mantine-focus-auto.m_849cf0da').click();
  await page.getByRole('link', { name: 'Playground' }).click();
  await clickAndClosePopup(page, () => page.getByRole('link', { name: 'Account' }).click());
  await page.getByRole('button', { name: 'Logout' }).first().click();
});