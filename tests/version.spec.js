const { test, expect } = require('playwright/test');
const { version } = require('../package.json');
const api = 'https://api.github.com/repos/yaztak1227/getting_migration_tool';
const current = 'v' + version;

test('the release panel shows only newer stable tags and remembers the version read', async ({ page }) => {
  let requests = 0;
  let latest = 'v10.0.0';
  await page.route(api + '/**', route => {
    const url = route.request().url();
    if (url === api + '/tags?per_page=100') {
      requests++;
      return route.fulfill({ json: [current, latest, 'v9.99.9', 'v11.0.0-rc.1', 'v12.0.0+dev', 'other'].map(name => ({name})) });
    }
    return route.fulfill({ json: { tag_name: latest, body: 'Changes\n<b>New report</b>' } });
  });
  await page.goto('/');
  const icon = page.locator('#versionButton');
  await expect(icon).toHaveClass(/has-update/);
  expect(await icon.evaluate(el => getComputedStyle(el,'::after').animationName)).not.toBe('none');
  await icon.click();
  await expect(page.locator('#versionCurrent')).toContainText(current);
  await expect(page.locator('#versionStatus')).toContainText(latest);
  await expect(page.locator('#versionNotes')).toHaveText('Changes\n<b>New report</b>');
  await expect(page.locator('#versionNotes b')).toHaveCount(0);
  await expect(icon).not.toHaveClass(/has-update/);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(icon).not.toHaveClass(/has-update/);
  expect(requests).toBe(1);
  latest = 'v10.0.1';
  await page.evaluate(() => localStorage.removeItem('lm_github_release_v1'));
  await page.reload();
  await expect(icon).toHaveClass(/has-update/);
  await icon.click();
  await expect(page.locator('#versionStatus')).toContainText(latest);
  await expect(page.locator('#versionHistory')).toHaveAttribute('href', /\/releases\/tag\/v10\.0\.1$/);
});

test('offline check can be retried, with the current tag and language switches', async ({page}) => {
  let offline = true;
  await page.route('**/api/versions', r => r.abort());
  await page.route(api + '/**', r => offline ? r.abort() : r.fulfill({json:[{name:current}]}));
  await page.goto('/');
  await page.selectOption('#languageSelect','ja');
  await page.click('#versionButton');
  await expect(page.locator('#versionStatus')).toHaveText('更新を確認できませんでした。');
  offline = false;
  await page.click('#versionCheck');
  await expect(page.locator('#versionStatus')).toHaveText('最新版です。');
  await expect(page.locator('#versionButton')).not.toHaveClass(/has-update/);
  await page.keyboard.press('Escape');
  await page.selectOption('#languageSelect','fr');
  await page.click('#versionButton');
  await expect(page.locator('#versionStatus')).toHaveText('À jour');
});

test('a tag without notes remains visible with reduced motion in both views', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(api + '/**', r => r.request().url().includes('/tags?')
    ? r.fulfill({json:[{name:'v9.1.2'}]}) : r.fulfill({status:404}));
  await page.goto('/');
  const button = page.locator('#versionButton');
  await expect(button).toHaveClass(/has-update/);
  expect(await button.evaluate(el => getComputedStyle(el,'::after').animationName)).toBe('none');
  for (const [width,height] of [[320,640],[768,900],[1440,900],[812,320]]) {
    await page.setViewportSize({width,height});
    for (const view of ['KingdomInfo','RankDistribution']) {
      await page.click('#show'+view+'Button');
      await button.click();
      await expect(page.locator('#versionStatus')).toContainText('v9.1.2');
      await expect(page.locator('#versionNotes')).toBeHidden();
      expect(await page.evaluate(() => {
        const box = document.querySelector('#versionPanel').getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth;
      })).toBe(true);
      await page.screenshot({path:'/tmp/migration-info-'+view+'-'+width+'.png'});
      await page.keyboard.press('Escape');
    }
  }
});

test('GitHub tag feed supplies the update when the REST limit is reached', async ({page}) => {
  await page.route(api + '/**', route => route.fulfill({status:403}));
  await page.route('**/api/versions', route => route.fulfill({
    contentType: 'application/atom+xml',
    body: '<feed xmlns="http://www.w3.org/2005/Atom"><entry><id>tag:github.com,2008:Repository/1/v8.2.1</id><content type="html">&lt;p&gt;New graph&lt;/p&gt;</content></entry></feed>',
  }));
  await page.goto('/');
  await expect(page.locator('#versionButton')).toHaveClass(/has-update/);
  await page.click('#versionButton');
  await expect(page.locator('#versionStatus')).toContainText('v8.2.1');
  await expect(page.locator('#versionNotes')).toHaveText('New graph');
});
