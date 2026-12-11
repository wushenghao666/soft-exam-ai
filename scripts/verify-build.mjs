import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4175/soft-exam-ai/';
const deployment = JSON.parse(await readFile('vercel.json', 'utf8'));
const csp = deployment.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
const errors = [];
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    page.on('dialog', (dialog) => dialog.accept());
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (request) => errors.push(`${request.url()} ${request.failure()?.errorText}`));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    // 本地模拟托管响应头，验证 CSP 可运行；不宣称远程头已生效。
    await page.route('http://127.0.0.1:4175/**', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'Content-Security-Policy': csp } });
    });
    for (const path of ['', 'case', 'essay', 'template', 'settings', 'help']) {
      await page.goto(`${base}#/${path}`);
      await page.locator('main h1').waitFor();
      await page.reload();
      await page.locator('main h1').waitFor();
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${path} 横向溢出`,
      );
    }
    await page.goto(`${base}#/case`);
    await page.getByRole('button', { name: '加载演示案例' }).click();
    await page.getByRole('button', { name: '开始自主作答' }).waitFor();
    await page.getByRole('button', { name: '切换深色主题' }).click();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      '案例生成结果横向溢出',
    );
    await page.screenshot({ path: `docs/screenshots/production-${width}.png`, fullPage: true });
    await page.getByRole('link', { name: '论文训练', exact: true }).click();
    await page.getByRole('tab', { name: '项目模板', exact: true }).click();
    await page.getByRole('button', { name: '填入虚构示例', exact: true }).click();
    await page.getByRole('link', { name: '按模板写参考论文', exact: true }).click();
    await page.getByLabel('论文题目', { exact: true }).fill('论软件架构演化及其应用');
    await page.getByLabel('完整论述要求（每行一项）').fill('介绍项目职责\n分析演化动因\n说明实施与验证');
    await page.getByRole('button', { name: '生成完整参考论文', exact: true }).click();
    await page.getByText('原创演示参考论文，项目为虚构模拟。').waitFor();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      '参考论文 Markdown 横向溢出',
    );
    await page.screenshot({ path: `docs/screenshots/production-essay-${width}.png`, fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
console.log(
  '生产子路径 /soft-exam-ai/：双尺寸、6 页面、刷新、案例结果、模板参考论文 Markdown 及模拟 CSP 均通过；无控制台/页面/资源错误。',
);
