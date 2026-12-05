const { test, expect } = require("@playwright/test");
test("Crypto Calculator loads and calculation controls work", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-tab="calc"]').click();
  await expect(page.locator("#calculate")).toBeVisible();
  await page.locator("#amount").fill("2");
  await page.locator("#buy").fill("100");
  await page.locator("#sell").fill("150");
  await page.locator("#calculate").click();
  await expect(page.locator("#cost")).toContainText("200.20");
  await expect(page.locator("#proceeds")).toContainText("299.70");
  await expect(page.locator("#net")).toContainText("99.50");
});
test("Crypto Calculator has no horizontal page overflow", async ({ page }) => {
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
});
