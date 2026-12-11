import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';

const base = 'https://wushenghao666.github.io/soft-exam-ai/';
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
const errors = [];
try {
  for (const [name, width] of [
    ['desktop', 1440],
    ['mobile', 390],
  ]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('requestfailed', (request) => errors.push(`${request.url()} ${request.failure()?.errorText}`));
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    await expect(page.locator('main h1')).toContainText('让每一次练习');
    const first = page.getByRole('link', { name: '开始案例练习', exact: true });
    const second = page.getByRole('link', { name: '进入论文训练', exact: true });
    assert.equal(await first.getAttribute('class'), await second.getAttribute('class'));
    await expect(page.locator('.module-grid > *')).toHaveCount(2);
    await page.screenshot({ path: `docs/screenshots/public-home-${name}.png`, fullPage: true });
    for (const path of ['case', 'essay', 'essay?tab=template', 'settings', 'help', 'template']) {
      await page.goto(`${base}#/${path}`);
      await expect(page.locator('main h1')).toBeVisible();
      await page.reload();
      await expect(page.locator('main h1')).toBeVisible();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    await page.goto(`${base}#/case`);
    await page.getByRole('button', { name: '填入所选题目', exact: true }).click();
    await expect(page.getByRole('heading', { name: '空气质量监测与计算系统', exact: true })).toBeVisible();
    await expect(page.locator('main table')).toHaveCount(2);
    await page.goto(`${base}#/essay`);
    await expect(page.getByLabel('选择论文题').locator('option')).toHaveCount(4);
    await page.getByLabel('选择论文题').selectOption('builtin:essay-4');
    await page.getByRole('button', { name: '填入所选题目', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: '论检索增强生成技术及其应用', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: '项目模板', exact: true }).click();
    await expect(page.getByLabel('项目名称', { exact: false })).toBeVisible();
    await expect(page.locator('main h1')).toHaveText('论文训练');
    await context.close();
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
console.log(
  '公网 HTTP 200；桌面/手机、双入口、6路由刷新、案例表格、四道论文及模板标签通过。未调用 AI 接口。',
);
