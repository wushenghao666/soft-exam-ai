import { chromium, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4175/';
const deployment = JSON.parse(await readFile('vercel.json', 'utf8'));
const csp = deployment.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
const errors = [];
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    const page = await context.newPage();
    page.on('dialog', (d) => d.accept());
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.route('http://127.0.0.1:4175/**', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'Content-Security-Policy': csp } });
    });
    for (const path of ['', 'case', 'essay', 'template', 'settings', 'help']) {
      await page.goto(`${base}#/${path}`);
      await expect(page.locator('main h1')).toBeVisible();
      await page.reload();
      await expect(page.locator('main h1')).toBeVisible();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    await page.goto(`${base}#/case`);
    await page.getByRole('button', { name: '确认题目' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: '收起导航栏' }).click();
    await page.getByRole('button', { name: '使用示例作答' }).click();
    await page.getByRole('button', { name: '批改当前小题' }).click();
    await expect(page.locator('.score-summary')).toBeVisible();
    await page.getByRole('button', { name: '切换深色主题' }).click();
    await page.screenshot({ path: `docs/screenshots/production-${width}.png`, fullPage: true });
    await page.goto(`${base}#/essay`);
    await page.getByRole('button', { name: '确认题目' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('tab', { name: '模板写作', exact: true }).click();
    await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
    await page.getByRole('button', { name: '填入虚构示例' }).click();
    await page.getByRole('button', { name: '生成参考论文', exact: true }).click();
    await expect(page.getByText('原创演示参考论文，项目为虚构模拟。')).toBeVisible();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: `docs/screenshots/production-essay-${width}.png`, fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
console.log(`生产构建（${base}）、六路由刷新、双尺寸、单题批改、模板写作、深色与 CSP 验证通过。`);
