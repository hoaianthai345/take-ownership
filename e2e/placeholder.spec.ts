import { test, expect } from '@playwright/test';

test.describe('Placeholder E2E test', () => {
  test('home page loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Thiết bị tân trang chất lượng');
  });
});
