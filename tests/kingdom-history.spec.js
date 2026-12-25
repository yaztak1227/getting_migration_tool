const { test, expect } = require('playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const output = path.resolve(__dirname, '../output/kingdom-history');

test('recent kingdom inputs persist separately from named saved lists and restore the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    localStorage.setItem('lm_saved_kingdom_lists_v1', JSON.stringify([
      { name: 'Named list', value: '999', updatedAt: new Date().toISOString() },
    ]));
  });
  await page.goto('/');
  const input = page.locator('#kingdomRangeListInput');
  await expect(page.locator('#kingdomHistory')).toBeVisible();
  await expect(page.locator('#clearKingdomHistoryButton')).toBeDisabled();
  await input.fill('123 456');
  await input.press('Tab');
  await expect(page.locator('#kingdomHistory')).toBeVisible();
  await input.fill('789,101');
  await input.press('Tab');
  await page.reload();
  await expect(page.locator('#kingdomHistory')).toBeVisible();
  await page.locator('#kingdomHistorySummary').click();
  await expect(page.locator('#kingdomHistoryList .kingdom-history-item')).toHaveCount(2);
  await page.locator('#kingdomHistoryList .kingdom-history-item').nth(1).click();
  await expect(input).toHaveValue('123 456');
  expect(new URL(page.url()).searchParams.get('kingdom')).toBe('123,456');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#showRankDistributionButton').click();
  await expect(page.locator('#rankKingdomHistory')).toBeVisible();
  await page.locator('#rankKingdomHistorySummary').click();
  await page.locator('#rankKingdomHistoryList .kingdom-history-item').filter({ hasText: '123 456' }).click();
  await expect(page.locator('#rankChartKingdomInput')).toHaveValue('123,456');
  await page.locator('#showKingdomInfoButton').click();
  await page.locator('#kingdomHistorySummary').click();
  await page.locator('#clearKingdomHistoryButton').click();
  await expect(page.locator('#clearKingdomHistoryButton')).toBeDisabled();
  await expect(page.locator('#kingdomHistoryList')).toContainText('No history yet.');
  expect(await page.evaluate(() => localStorage.getItem('lm_kingdom_input_history_v1'))).toBeNull();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lm_saved_kingdom_lists_v1'))[0].name)).toBe('Named list');
  await page.reload();
  await expect(page.locator('#clearKingdomHistoryButton')).toBeDisabled();
});

test('history arrows stay beside both inputs and dropdowns fit narrow and short viewports', async ({ page }) => {
  await fs.mkdir(output, { recursive: true });
  await page.addInitScript(() => {
    localStorage.setItem('lm_kingdom_input_history_v1', JSON.stringify([
      { value: '123,456', updatedAt: new Date().toISOString() },
      { value: '789,101', updatedAt: new Date().toISOString() },
    ]));
  });
  for (const [width, height] of [[1440, 900], [768, 900], [320, 720], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const [inputId, summaryId, panelId] of [
      ['kingdomRangeListInput', 'kingdomHistorySummary', 'kingdomHistoryPanel'],
      ['rankChartKingdomField', 'rankKingdomHistorySummary', 'rankKingdomHistoryPanel'],
    ]) {
      if (inputId === 'rankChartKingdomField') await page.locator('#showRankDistributionButton').click();
      const input = await page.locator(`#${inputId}`).boundingBox();
      const arrow = await page.locator(`#${summaryId}`).boundingBox();
      expect(arrow.x).toBeGreaterThanOrEqual(input.x + input.width + 3);
      expect(arrow.width).toBeGreaterThanOrEqual(40);
      await page.locator(`#${summaryId}`).click();
      await expect(page.locator(`#${panelId}`)).toBeVisible();
      const panel = await page.locator(`#${panelId}`).boundingBox();
      expect(panel.x).toBeGreaterThanOrEqual(0);
      expect(panel.x + panel.width).toBeLessThanOrEqual(width);
      expect(panel.y).toBeGreaterThanOrEqual(0);
      expect(panel.y + panel.height).toBeLessThanOrEqual(height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: path.join(output, `${inputId}-${width}x${height}.png`) });
      await page.keyboard.press('Escape');
      await expect(page.locator(`#${panelId}`)).toBeHidden();
      await expect(page.locator(`#${summaryId}`)).toBeFocused();
    }
  }
});
