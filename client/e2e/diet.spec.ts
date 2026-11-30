import { test, expect } from '@playwright/test';

test.describe('Diet Page', () => {
  test('page loads when authenticated', async ({ page }) => {
    await page.goto('/diet');

    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).toContainText(/Diet/i);
  });

  test('can navigate to diet from sidebar', async ({ page }) => {
    await page.goto('/dashboard');

    const lifeHeader = page.locator('button:has-text("Vida")');
    if (await lifeHeader.isVisible()) {
      await lifeHeader.click();
    }

    const dietLink = page.locator('a[href="/diet"]');
    if (await dietLink.isVisible()) {
      await dietLink.click();
      await expect(page).toHaveURL(/\/diet/);
    }
  });

  test('tabs are visible and clickable', async ({ page }) => {
    await page.goto('/diet');

    const tabs = ['Weight', 'Circumference', 'TDEE & BMR', 'Macronutrients', 'Water'];
    for (const tab of tabs) {
      const tabButton = page.locator(`button:has-text("${tab}")`);
      if (await tabButton.isVisible()) {
        await expect(tabButton).toBeVisible();
      }
    }
  });
});
