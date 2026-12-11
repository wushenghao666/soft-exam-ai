import { test, expect } from '@playwright/test';
import { demoCase, demoTemplate, demoDraft } from '../src/fixtures/demo';

test('完整案例演示、批改与参考答案', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#/case');
  await page.getByRole('button', { name: '加载演示案例' }).click();
  await expect(page.getByText(demoCase.title, { exact: true })).toBeVisible();
  const reference = page.getByText('查看参考答案（建议作答后展开）').first();
  await expect(reference.locator('..')).not.toHaveAttribute('open');
  await page.getByRole('button', { name: '开始自主作答' }).click();
  await page.getByRole('button', { name: '填入示例作答' }).click();
  await page.getByRole('button', { name: '加载演示批改' }).click();
  await expect(page.locator('.score-summary strong')).toHaveText('18 / 25');
  await page.screenshot({
    path: `docs/screenshots/case-result-${test.info().project.name}.png`,
    fullPage: true,
  });
  await expect(
    page.getByText('固定演示评分，基于内置示例作答，不评价你新输入的答案。非官方评分。'),
  ).toBeVisible();
  await page.getByLabel('已有评分标准 / 补充要求（可选）').fill('请关注可接受的其他合理方案。');
  await expect(page.locator('.score-summary')).toHaveCount(0);
  await page.getByRole('tab', { name: '参考答案' }).click();
  await expect(page.getByText('参考答案与解析', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
test('论文示例评价、原文批注与输入修改失效', async ({ page }) => {
  await page.goto('/#/essay');
  await page.getByRole('button', { name: '加载演示论文题' }).click();
  await page.getByRole('button', { name: '开始自主写作', exact: true }).click();
  await page.getByRole('button', { name: '填入示例论文', exact: true }).click();
  await page.getByRole('button', { name: '加载演示论文评价', exact: true }).click();
  await expect(page.locator('.score-summary strong')).toHaveText('59 / 75');
  await expect(page.getByRole('heading', { name: '重点段落批注' })).toBeVisible();
  await expect(page.locator('.annotation blockquote').first()).toBeVisible();
  await page.screenshot({
    path: `docs/screenshots/essay-result-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.getByLabel('自定义评价规则（补充建议，不改变平台满分）').fill('检查原文技术依据。');
  await expect(page.locator('.score-summary')).toHaveCount(0);
});
test('模板填写、提纲、完整论文与本地导出', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/#/template');
  await page.getByRole('button', { name: '填入虚构示例', exact: true }).click();
  await expect(page.getByLabel('项目名称', { exact: false })).toHaveValue(demoTemplate.name);
  await page.getByRole('button', { name: '本地完整性检查' }).click();
  await expect(page.getByText(/本地字段完整性检查/)).toBeVisible();
  const fileEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 JSON', exact: true }).click();
  expect((await fileEvent).suggestedFilename()).toBe('项目模板.json');
  await page.getByRole('link', { name: '按模板写参考论文' }).click();
  await page.getByLabel('论文题目', { exact: true }).fill('论软件架构演化及其应用');
  await page
    .getByLabel('完整论述要求（每行一项）')
    .fill('介绍项目职责\n分析架构演化动因\n说明实施过程与验证');
  await page.getByRole('button', { name: '生成论文提纲', exact: true }).click();
  await expect(page.getByRole('heading', { name: '演示论文提纲' })).toBeVisible();
  await page.getByRole('button', { name: '生成完整参考论文', exact: true }).click();
  await expect(
    page.getByText('原创演示参考论文。项目完全虚构，非真实银行系统，不构成官方范文。'),
  ).toBeVisible();
  const exportEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出结果' }).click();
  expect((await exportEvent).suggestedFilename()).toBe('参考论文.md');
});
test('真实模式配置、模拟接口、异常与取消', async ({ page }) => {
  let responseMode = 'ok';
  await page.route('https://api.test.example/**', async (route) => {
    if (responseMode === '401') {
      await route.fulfill({ status: 401, body: 'unauthorized' });
      return;
    }
    if (responseMode === '404') {
      await route.fulfill({ status: 404, body: 'missing' });
      return;
    }
    if (responseMode === 'network') {
      await route.abort('failed');
      return;
    }
    if (responseMode === 'invalid') {
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: 'data: {"choices":[{"delta":{"content":"{}"}}]}\n\ndata: [DONE]\n\n',
      });
      return;
    }
    if (responseMode === 'pending') {
      await new Promise((resolve) => setTimeout(resolve, 1800));
    }
    const request = route.request().postDataJSON() as { messages: { content: string }[] };
    const text = request.messages.some((m) => m.content === 'Reply with OK.')
      ? 'OK'
      : JSON.stringify(demoCase);
    await route
      .fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`,
      })
      .catch(() => {});
  });
  await page.goto('/#/settings');
  await page.getByRole('radio').nth(1).check();
  await expect(page.getByRole('button', { name: '测试真实连接' })).toBeDisabled();
  await page.getByLabel('AI 服务商').selectOption('custom');
  await page.getByLabel('API Base URL').fill('https://api.test.example/v1');
  await page.getByLabel('Model ID').fill('test-model');
  await page.getByLabel('API Key', { exact: true }).fill('test-only-placeholder');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: '测试真实连接' }).click();
  await expect(page.getByText('真实接口已响应 · test-model')).toBeVisible();
  for (const [mode, message] of [
    ['401', 'API Key 无效'],
    ['404', '模型不存在'],
    ['network', 'CORS'],
  ]) {
    responseMode = mode;
    await page.getByRole('button', { name: '测试真实连接' }).click();
    await expect(page.getByRole('alert')).toContainText(message);
  }
  responseMode = 'ok';
  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await page.getByRole('button', { name: '生成模拟案例', exact: true }).click();
  await expect(page.getByText(demoCase.title, { exact: true })).toBeVisible();
  page.on('dialog', (dialog) => dialog.accept());
  responseMode = 'invalid';
  await page.getByRole('button', { name: '重新生成 / 变式命题' }).click();
  await expect(page.getByRole('alert')).toContainText('title');
  responseMode = 'pending';
  await page.getByRole('button', { name: '重新生成 / 变式命题' }).click();
  await page.getByRole('button', { name: '停止生成' }).click();
  await expect(page.getByRole('alert')).toContainText('已取消');
  const stores = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }));
  expect(stores).toEqual({ local: 0, session: 0 });
  await page.reload();
  await page.getByRole('link', { name: '模型配置', exact: true }).click();
  await expect(page.getByLabel('API Key', { exact: true })).toHaveValue('');
});
test('全部主页面、深色与无水平溢出', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const route of ['', 'case', 'essay', 'template', 'settings', 'help']) {
    await page.goto(`/#/${route}`);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (testInfo.project.name === 'desktop')
      await page.screenshot({ path: `docs/screenshots/${route || 'home'}.png`, fullPage: true });
  }
  await page.getByRole('button', { name: '切换深色主题' }).click();
  await expect(page.locator('.app')).toHaveClass(/dark/);
  await page.screenshot({ path: `docs/screenshots/${testInfo.project.name}-dark.png`, fullPage: true });
  expect(errors).toEqual([]);
});
test('导入模板、文本题面与手动案例批改输入', async ({ page }) => {
  await page.goto('/#/template');
  await page.locator('input[type=file]').setInputFiles({
    name: 'template.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(demoTemplate)),
  });
  await expect(page.getByLabel('项目名称', { exact: false })).toHaveValue(demoTemplate.name);
  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await page.getByRole('tab', { name: '作答与批改' }).click();
  await page.getByRole('button', { name: '手动录入', exact: true }).click();
  await page.locator('input[accept=".txt,.md"]').setInputFiles({
    name: 'case.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('公开模拟题：一个分层架构系统需要提升性能。'),
  });
  await page.getByLabel('问题 1 题干', { exact: true }).fill('分析缓存的收益与一致性风险。');
  await page.getByRole('button', { name: '结束编辑' }).click();
  await page.getByLabel(/问题 1 作答/).fill('缓存降低读取压力，但需要考虑更新一致性与失效风险。');
  await expect(page.getByRole('button', { name: '加载演示批改' })).toBeEnabled();
});
test('授权题库选题与刷新清除', async ({ page }) => {
  await page.goto('/#/case');
  const entry = {
    id: 'authorized-1',
    label: '用户有权使用的案例',
    year: 2024,
    source: '用户自编 / 非官方真题',
    question: demoCase,
  };
  await page.locator('input[accept=".json"]').setInputFiles({
    name: 'bank.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, kind: 'case', entries: [entry] })),
  });
  await page.getByLabel('选择案例题').selectOption(entry.id);
  await page.getByRole('button', { name: '填入所选题目' }).click();
  await expect(page.getByText(/用户导入 · 用户自编/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('选择案例题').locator('option')).toHaveCount(1);
});
test('无 API 模式取消本地演示，不留下残缺结果', async ({ page }) => {
  await page.goto('/#/essay');
  await page.getByRole('button', { name: '加载演示论文题' }).click();
  await page.getByRole('button', { name: '停止生成' }).click();
  await expect(page.getByRole('alert')).toContainText('已取消');
  await expect(page.getByText('论文训练题', { exact: true })).toBeVisible();
  expect(demoDraft.stages.length).toBe(7);
});
