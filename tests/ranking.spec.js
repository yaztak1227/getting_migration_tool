const { test, expect } = require("playwright/test");

function buildCache(power, kingdomList) {
  return {
    requestedAt: new Date().toISOString(),
    requestPlan: {
      power,
      num: 90,
      status: 0,
      order: 1,
      url: "/api/migration",
      method: "POST",
    },
    requestPayload: {
      power,
      num: 90,
      status: 0,
      order: 1,
    },
    kingdomList,
  };
}

test.describe("ranking page", () => {
  test("restores power and kingdom chart inputs from the URL path", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const baseRows = [
        { kingdomId: 1780, rank: 10, num: 90, status: 1 },
        { kingdomId: 1805, rank: 30, num: 90, status: 1 },
      ];
      const store = {
        items: {
          1000: buildCacheForBrowser(1000, baseRows),
          1100: buildCacheForBrowser(1100, [
            { kingdomId: 1780, rank: 15, num: 90, status: 1 },
            { kingdomId: 1805, rank: 30, num: 90, status: 1 },
          ]),
          1200: buildCacheForBrowser(1200, [
            { kingdomId: 1780, rank: 20, num: 90, status: 1 },
            { kingdomId: 1805, rank: 41, num: 90, status: 1 },
          ]),
        },
      };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify(store));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: {
            power,
            num: 90,
            status: 0,
            order: 1,
            url: "/api/migration",
            method: "POST",
          },
          requestPayload: {
            power,
            num: 90,
            status: 0,
            order: 1,
          },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.2B/1780,1805");

    await expect(page.locator("#rankChartPage")).toBeVisible();
    await expect(page.locator("#languageSelect")).toBeVisible();
    await expect(page.locator("#themeSelect")).toBeVisible();
    await expect(page.locator("#rankChartPowerRangeInput")).toHaveValue("1.0-1.2B");
    await expect(page.locator("#rankChartKingdomInput")).toHaveValue("1780,1805");
    await expect(page.locator(".rank-chart-canvas-wrap")).toHaveCount(2);
    await expect(page.locator("#rankChartStatus")).toBeHidden();
    await expect(page.locator("#renderRankChartButton")).toHaveCount(0);
  });

  test("switches rendered ranking charts between bar and line types", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const store = {
        items: {
          1000: buildCacheForBrowser(1000, [{ kingdomId: 1780, rank: 10, num: 90, status: 1 }]),
          1100: buildCacheForBrowser(1100, [{ kingdomId: 1780, rank: 18, num: 90, status: 1 }]),
        },
      };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify(store));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: {
            power,
            num: 90,
            status: 0,
            order: 1,
            url: "/api/migration",
            method: "POST",
          },
          requestPayload: {
            power,
            num: 90,
            status: 0,
            order: 1,
          },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.1B/1780");
    await expect(page.getByRole("tab", { name: "Bar", exact: true })).toHaveAttribute("aria-selected", "true");

    await expect
      .poll(() =>
        page.evaluate(() => {
          const canvas = document.querySelector("#rankChartCanvasList canvas");
          return window.Chart.getChart(canvas).config.type;
        })
      )
      .toBe("bar");

    await page.getByRole("tab", { name: "Line", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Line", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const canvas = document.querySelector("#rankChartCanvasList canvas");
          return window.Chart.getChart(canvas).config.type;
        })
      )
      .toBe("line");
  });

  test("uses the same Y-axis maximum across five ranking charts", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const store = {
        items: {
          1000: buildCacheForBrowser(1000, [
            { kingdomId: 1780, rank: 10, num: 90, status: 1 },
            { kingdomId: 1805, rank: 50, num: 90, status: 1 },
            { kingdomId: 1910, rank: 49, num: 90, status: 1 },
            { kingdomId: 2040, rank: 48, num: 90, status: 1 },
            { kingdomId: 2110, rank: 47, num: 90, status: 1 },
          ]),
          1100: buildCacheForBrowser(1100, [
            { kingdomId: 1780, rank: 14, num: 90, status: 1 },
            { kingdomId: 1805, rank: 1, num: 90, status: 1 },
            { kingdomId: 1910, rank: 1, num: 90, status: 1 },
            { kingdomId: 2040, rank: 2, num: 90, status: 1 },
            { kingdomId: 2110, rank: 3, num: 90, status: 1 },
          ]),
        },
      };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify(store));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: {
            power,
            num: 90,
            status: 0,
            order: 1,
            url: "/api/migration",
            method: "POST",
          },
          requestPayload: {
            power,
            num: 90,
            status: 0,
            order: 1,
          },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.1B/1780,1805,1910,2040,2110");
    await expect(page.locator(".rank-chart-canvas-wrap")).toHaveCount(5);

    const chartState = await page.evaluate(() =>
      [...document.querySelectorAll("#rankChartCanvasList canvas")].map((canvas) => ({
        yAxisMax: window.Chart.getChart(canvas).options.scales.y.max,
        aria: canvas.getAttribute("aria-label"),
      }))
    );

    expect(chartState.map(({ yAxisMax }) => yAxisMax)).toEqual([50, 50, 50, 50, 50]);
    expect(chartState[0].aria).toContain("Unavailable");
    expect(chartState.slice(1).every(({ aria }) => !aria.includes("Unavailable"))).toBe(true);
  });

  test("carries more than four kingdom IDs from the search page into the ranking URL", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const kingdomRows = [
        { kingdomId: 1780, rank: 10, num: 90, status: 1 },
        { kingdomId: 1805, rank: 20, num: 90, status: 1 },
        { kingdomId: 1910, rank: 30, num: 90, status: 1 },
        { kingdomId: 2040, rank: 40, num: 90, status: 1 },
        { kingdomId: 2110, rank: 50, num: 90, status: 1 },
      ];
      const nextRows = kingdomRows.map((row, index) => ({
        ...row,
        rank: row.rank + index + 1,
      }));
      const store = {
        items: {
          1000: buildCacheForBrowser(1000, kingdomRows),
          1100: buildCacheForBrowser(1100, nextRows),
        },
      };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify(store));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: {
            power,
            num: 90,
            status: 0,
            order: 1,
            url: "/api/migration",
            method: "POST",
          },
          requestPayload: {
            power,
            num: 90,
            status: 0,
            order: 1,
          },
          kingdomList,
        };
      }
    });
    await page.reload();

    await page.locator("#rankChartCacheOptionsSummary").click();
    await page.locator("#settingsTabData").click();
    await page.locator("#powerSelect").fill("1.0B 1.1B");
    await page.locator("#kingdomRangeListInput").fill("1780 1805 1910 2040 2110");
    await page.locator("#openRankChartButton").click();

    await expect(page.locator("#rankChartKingdomInput")).toHaveValue("1780,1805,1910,2040,2110");
    await expect(page.locator(".rank-chart-canvas-wrap")).toHaveCount(5);
    expect(new URL(page.url()).pathname).toBe('/ranking');
    expect(new URL(page.url()).searchParams.get('kingdom')).toBe('1780,1805,1910,2040,2110');
  });

  test("exports five or more ranking charts as zipped image batches", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const kingdomRows = [
        { kingdomId: 1780, rank: 10, num: 90, status: 1 },
        { kingdomId: 1805, rank: 20, num: 90, status: 1 },
        { kingdomId: 1910, rank: 30, num: 90, status: 1 },
        { kingdomId: 2040, rank: 40, num: 90, status: 1 },
        { kingdomId: 2110, rank: 50, num: 90, status: 1 },
        { kingdomId: 2220, rank: 60, num: 90, status: 1 },
      ];
      const store = {
        items: {
          1000: buildCacheForBrowser(1000, kingdomRows),
          1100: buildCacheForBrowser(
            1100,
            kingdomRows.map((row, index) => ({ ...row, rank: row.rank + index + 1 }))
          ),
        },
      };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify(store));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: {
            power,
            num: 90,
            status: 0,
            order: 1,
            url: "/api/migration",
            method: "POST",
          },
          requestPayload: {
            power,
            num: 90,
            status: 0,
            order: 1,
          },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.1B/1780,1805,1910,2040,2110,2220");
    await expect(page.locator(".rank-chart-canvas-wrap")).toHaveCount(6);

    await page.evaluate(() => {
      window.__rankChartExport = {
        batchSizes: [],
        files: [],
        download: null,
      };
      window.html2canvas = async (element) => {
        window.__rankChartExport.batchSizes.push(element.querySelectorAll("canvas").length);
        return {
          toBlob(callback) {
            callback(new Blob(["png"], { type: "image/png" }));
          },
        };
      };
      window.JSZip = class FakeJSZip {
        file(name, blob) {
          window.__rankChartExport.files.push({ name, type: blob.type });
        }

        async generateAsync(options) {
          return new Blob([JSON.stringify(options)], { type: "application/zip" });
        }
      };
      window.URL.createObjectURL = (blob) => {
        window.__rankChartExport.download = { type: blob.type };
        return "blob:rank-charts";
      };
      window.URL.revokeObjectURL = () => {};
      HTMLAnchorElement.prototype.click = function click() {
        window.__rankChartExport.download.name = this.download;
      };
    });

    await page.locator("#exportRankChartsImageButton").click();

    await expect(page.locator("#rankChartStatus")).toContainText("Saved the chart image(s).");
    const exportResult = await page.evaluate(() => window.__rankChartExport);
    expect(exportResult.batchSizes).toEqual([5, 1]);
    expect(exportResult.files.map((file) => file.name)).toEqual([
      expect.stringMatching(/ranking-charts-bar-\d{8}-\d{4}-part-01\.png/),
      expect.stringMatching(/ranking-charts-bar-\d{8}-\d{4}-part-02\.png/),
    ]);
    expect(exportResult.download.name).toMatch(/ranking-charts-bar-\d{8}-\d{4}\.zip/);
    expect(exportResult.download.type).toBe("application/zip");
  });

  test("restores power and kingdom chart inputs from query parameters", async ({ page }) => {
    await page.goto("/ranking?power=1.0-1.2B&kingdom=1780%2C1805");

    await expect(page.locator("#rankChartPage")).toBeVisible();
    await expect(page.locator("#rankChartPowerRangeInput")).toHaveValue("1.0-1.2B");
    await expect(page.locator("#rankChartKingdomInput")).toHaveValue("1780,1805");
  });

  test("moves power bounds with cached-threshold arrows without crossing", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const row = { kingdomId: 1780, rank: 10, num: 90, status: 1 };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify({
        items: {
          1000: buildCacheForBrowser(1000, [row]),
          1100: buildCacheForBrowser(1100, [{ ...row, rank: 14 }]),
          1200: buildCacheForBrowser(1200, [{ ...row, rank: 18 }]),
        },
      }));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: { power, num: 90, status: 0, order: 1, url: "/api/migration", method: "POST" },
          requestPayload: { power, num: 90, status: 0, order: 1 },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.2B/1780");
    const minPrevious = page.locator("#rankChartPowerMinPreviousButton");
    const minNext = page.locator("#rankChartPowerMinNextButton");
    const maxPrevious = page.locator("#rankChartPowerMaxPreviousButton");
    const maxNext = page.locator("#rankChartPowerMaxNextButton");
    await expect(minPrevious).toBeDisabled();
    await expect(minNext).toBeEnabled();
    await expect(maxPrevious).toBeEnabled();
    await expect(maxNext).toBeDisabled();

    await minNext.click();
    await expect(page.locator("#rankChartPowerMinValue")).toHaveValue("1.1B");
    await expect(page).toHaveURL(/power=1\.1B-1\.2B/);
    await expect(maxPrevious).toBeDisabled();
    await expect(minNext).toBeDisabled();

    await minPrevious.click();
    await expect(page.locator("#rankChartPowerMinValue")).toHaveValue("1.0B");
    await maxPrevious.click();
    await expect(page.locator("#rankChartPowerMaxValue")).toHaveValue("1.1B");
    await maxNext.click();
    await expect(page.locator("#rankChartPowerMaxValue")).toHaveValue("1.2B");
    await expect(page).toHaveURL(/power=1\.0B-1\.2B/);
  });

  test("keeps a non-100M cached threshold in the arrow URL and bound fields", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const row = { kingdomId: 1780, rank: 10, num: 90, status: 1 };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify({
        items: {
          1000: buildCacheForBrowser(1000, [row]),
          1050: buildCacheForBrowser(1050, [{ ...row, rank: 12 }]),
          1200: buildCacheForBrowser(1200, [{ ...row, rank: 18 }]),
        },
      }));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: { power, num: 90, status: 0, order: 1, url: "/api/migration", method: "POST" },
          requestPayload: { power, num: 90, status: 0, order: 1 },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/1.0-1.2B/1780");
    await page.locator("#rankChartPowerMinNextButton").click();
    await expect(page.locator("#rankChartPowerMinValue")).toHaveValue("1050M");
    await expect(page).toHaveURL(/power=1050M-1\.2B/);

    await page.reload();
    await expect(page.locator("#rankChartPowerMinValue")).toHaveValue("1050M");
    await expect(page.locator("#rankChartPowerMaxValue")).toHaveValue("1.2B");
  });

  test("keeps an arrow range in the URL when no 100M chart band can be drawn", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const row = { kingdomId: 1780, rank: 10, num: 90, status: 1 };
      localStorage.setItem("lm_migration_cache_store_v1", JSON.stringify({
        items: {
          500: buildCacheForBrowser(500, [row]),
          550: buildCacheForBrowser(550, [{ ...row, rank: 12 }]),
          600: buildCacheForBrowser(600, [{ ...row, rank: 14 }]),
        },
      }));

      function buildCacheForBrowser(power, kingdomList) {
        return {
          requestedAt: new Date().toISOString(),
          requestPlan: { power, num: 90, status: 0, order: 1, url: "/api/migration", method: "POST" },
          requestPayload: { power, num: 90, status: 0, order: 1 },
          kingdomList,
        };
      }
    });

    await page.goto("/ranking/500M-600M/1780");
    await page.locator("#rankChartPowerMinNextButton").click();
    await expect(page.locator("#rankChartPowerMinValue")).toHaveValue("550M");
    await expect(page).toHaveURL(/power=550M-600M/);
  });
});
