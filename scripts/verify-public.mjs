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
    page.on('pageerror', (e) => errors.push(e.message));
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    await expect(page.locator('main h1')).toContainText('让每一次练习');
    await page.screenshot({ path: `docs/screenshots/public-home-${name}.png`, fullPage: true });
    for (const path of ['case', 'essay', 'essay?tab=writing', 'settings', 'help', 'template']) {
      await page.goto(`${base}#/${path}`);
      await expect(page.locator('main h1')).toBeVisible();
      await page.reload();
      await expect(page.locator('main h1')).toBeVisible();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    await page.goto(`${base}#/case`);
    await page.getByRole('radio', { name: /预置真题/ }).check();
    await page.getByRole('button', { name: '确认题目' }).click();
    await expect(page.getByRole('heading', { name: '空气质量监测与计算系统', exact: true })).toBeVisible();
    await expect(page.locator('main table')).toHaveCount(1);
    await page.getByLabel('问题 1 作答', { exact: true }).fill('d、e；f、g；h、i；j、k；l；m。');
    await page.getByRole('button', { name: '下一小题' }).click();
    await expect(page.getByLabel('问题 2 作答', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: '收起导航栏' }).click();
    await expect(page.getByRole('navigation', { name: '主要导航' })).toHaveCount(0);
    await page.goto(`${base}#/essay`);
    await page.getByRole('radio', { name: /预置真题/ }).check();
    await page.getByLabel('选择论文题').selectOption('builtin:essay-4');
    await page.getByRole('button', { name: '确认题目' }).click();
    await expect(
      page.getByRole('heading', { name: '论检索增强生成技术及其应用', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: '模板写作', exact: true }).click();
    await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
    await expect(page.getByLabel('项目名称', { exact: true })).toBeVisible();
    await context.close();
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
console.log('公网 HTTP 200；双尺寸、六路由刷新、选题弹窗、单题切换、侧栏收起与论文模板验证通过。');
