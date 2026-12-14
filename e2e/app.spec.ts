import { test, expect, type Page } from '@playwright/test';
import { suppliedCase, suppliedEssays } from '../src/fixtures/pastQuestions';
import { demoCase, demoTemplate, demoDraft, demoCaseEvaluation } from '../src/fixtures/demo';

async function choose(page: Page, source: 'AI出题' | '自主输入题目' | '预置真题') {
  await page
    .getByRole('dialog')
    .getByRole('radio', { name: new RegExp(source) })
    .check();
}
async function confirm(page: Page) {
  await page.getByRole('button', { name: '确认题目', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
test('选题大弹窗、键盘关闭与单一操作入口', async ({ page }, testInfo) => {
  await page.goto('/#/case');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.getByLabel('考试科目', { exact: true }).fill('软件设计师');
  await expect(page.getByLabel('考试科目', { exact: true })).toHaveValue('软件设计师');
  await expect(dialog.getByRole('radio')).toHaveCount(3);
  await expect(dialog.getByRole('button', { name: '确认题目', exact: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: '填入真题', exact: true })).toHaveCount(0);
  await page.screenshot({
    path: `docs/screenshots/topic-dialog-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: '选择题目', exact: true }).click();
  await confirm(page);
  await expect(page.getByLabel('问题 1 作答', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '批改当前小题', exact: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: '生成当前小题参考答案', exact: true })).toHaveCount(1);
});
test('案例逐题作答、单题批改、结果保留与修改失效', async ({ page }, testInfo) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/#/case');
  await confirm(page);
  await page.getByRole('button', { name: '使用示例作答', exact: true }).click();
  await page.getByRole('button', { name: '批改当前小题', exact: true }).click();
  const first = demoCaseEvaluation.items[0];
  await expect(page.locator('.score-summary strong')).toHaveText(`${first.score} / ${first.maxScore}`);
  await expect(page.locator('.result-detail')).toHaveCount(1);
  await page.getByRole('button', { name: '生成当前小题参考答案' }).click();
  await expect(page.getByRole('heading', { name: '问题 1 · 参考答案', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '下一小题' }).click();
  await expect(page.getByLabel('问题 1 作答', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '问题 1 · 参考答案', exact: true })).toHaveCount(0);
  await expect(page.locator('.score-summary')).toHaveCount(0);
  await page.getByRole('button', { name: '使用示例作答' }).click();
  await page.getByRole('button', { name: '批改当前小题' }).click();
  const second = demoCaseEvaluation.items[1];
  await expect(page.locator('.score-summary strong')).toHaveText(`${second.score} / ${second.maxScore}`);
  await page.getByRole('button', { name: '上一小题' }).click();
  await expect(page.locator('.score-summary strong')).toHaveText(`${first.score} / ${first.maxScore}`);
  await page.screenshot({
    path: `docs/screenshots/case-result-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByLabel('问题 1 作答', { exact: true }).fill('改写答案');
  await expect(page.locator('.score-summary')).toHaveCount(0);
  await page.getByRole('button', { name: '下一小题' }).click();
  await expect(page.locator('.score-summary strong')).toHaveText(`${second.score} / ${second.maxScore}`);
});
test('预置案例完整背景、一次一题与宽幅单栏', async ({ page }, testInfo) => {
  await page.goto('/#/case');
  await choose(page, '预置真题');
  await confirm(page);
  await expect(page.getByRole('heading', { name: suppliedCase.title, exact: true })).toBeVisible();
  await expect(page.locator('main table')).toHaveCount(1);
  await expect(page.getByRole('cell', { name: '可用性', exact: true })).toBeVisible();
  await expect(page.getByText(suppliedCase.requirements[12], { exact: true })).toBeVisible();
  expect(
    await page
      .locator('.case-background > p')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(15);
  await expect(page.locator('main .split-layout')).toHaveCount(0);
  await page.getByLabel('问题 1 作答', { exact: true }).fill('d、e；f、g；h、i；j、k；l；m。');
  await page.getByRole('button', { name: '下一小题' }).click();
  await expect(page.getByRole('columnheader', { name: '场景要素', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '可用性', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '下一小题' })).toBeDisabled();
  await page.getByRole('button', { name: '上一小题' }).click();
  await expect(page.getByLabel('问题 1 作答', { exact: true })).toHaveValue('d、e；f、g；h、i；j、k；l；m。');
  await page.getByRole('button', { name: '收起导航栏' }).click();
  await expect(page.getByRole('navigation', { name: '主要导航' })).toHaveCount(0);
  const width = await page.locator('.question-panel').evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(testInfo.project.name === 'desktop' ? 850 : 310);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: `docs/screenshots/past-case-${testInfo.project.name}.png`, fullPage: true });
});
test('自主输入案例、TXT导入与校验', async ({ page }) => {
  await page.goto('/#/case');
  await choose(page, '自主输入题目');
  await page.getByRole('button', { name: '确认题目' }).click();
  await expect(page.getByRole('alert')).toContainText('请填写');
  await page.getByLabel('案例标题').fill('分层架构性能分析');
  await page.locator('input[accept=".txt,.md"]').setInputFiles({
    name: 'case.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('某应用采用分层架构，需要优化高并发读取。'),
  });
  await page.getByLabel('问题 1 题干', { exact: true }).fill('分析缓存收益与一致性风险。');
  await confirm(page);
  await page.getByLabel('问题 1 作答', { exact: true }).fill('缓存可以降低数据库读取压力。');
  await expect(page.getByRole('button', { name: '批改当前小题' })).toBeEnabled();
});
test('论文单栏作答、评价与原文批注', async ({ page }, testInfo) => {
  await page.goto('/#/essay');
  await confirm(page);
  await page.getByRole('button', { name: '使用示例论文' }).click();
  await page.getByRole('button', { name: '批改论文', exact: true }).click();
  await expect(page.locator('.score-summary strong')).toHaveText('59 / 75');
  await expect(page.getByRole('heading', { name: '重点段落批注' })).toBeVisible();
  await expect(page.locator('main .split-layout')).toHaveCount(0);
  await page.screenshot({
    path: `docs/screenshots/essay-result-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByLabel('论文正文').fill('改写后的正文');
  await expect(page.locator('.score-summary')).toHaveCount(0);
});
test('四道预置论文、模板与作答保留', async ({ page }, testInfo) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/#/essay');
  await choose(page, '预置真题');
  await expect(page.getByLabel('选择论文题').locator('option')).toHaveCount(4);
  for (let i = 0; i < suppliedEssays.length; i++) {
    if (i > 0) await page.getByRole('button', { name: '更换题目' }).click();
    const entry = suppliedEssays[i];
    await page.getByLabel('选择论文题').selectOption(`builtin:${entry.id}`);
    await confirm(page);
    await expect(page.getByRole('heading', { name: entry.label, exact: true })).toBeVisible();
    for (const requirement of entry.question.requirements)
      await expect(page.getByText(requirement, { exact: true })).toBeVisible();
  }
  await page.getByLabel('论文正文').fill('我的论文正文');
  await page.getByRole('tab', { name: '模板写作', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '先填写项目模板' })).toBeVisible();
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await page.getByLabel('项目名称', { exact: true }).fill('公开学习项目');
  await expect(page.getByRole('heading', { name: '模板写作', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: '论文作答' }).click();
  await expect(page.getByLabel('论文正文')).toHaveValue('我的论文正文');
  await page.getByRole('tab', { name: '模板写作', exact: true }).click();
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await page.screenshot({
    path: `docs/screenshots/essay-template-${testInfo.project.name}.png`,
    fullPage: true,
  });
});
test('论文自主输入题目', async ({ page }) => {
  await page.goto('/#/essay');
  await choose(page, '自主输入题目');
  await page.getByLabel('论文题目', { exact: true }).fill('论软件架构设计');
  await page.getByLabel('命题背景').fill('架构设计支持质量属性实现。');
  await page.getByLabel('完整论述要求（每行一项）').fill('介绍项目\n说明架构设计过程\n评价实施效果');
  await confirm(page);
  await expect(page.getByRole('heading', { name: '论软件架构设计', exact: true })).toBeVisible();
  await expect(page.getByLabel('论文正文')).toBeVisible();
});
test('项目模板、提纲、完整参考论文与导出', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/#/essay');
  await confirm(page);
  await page.getByRole('tab', { name: '模板写作', exact: true }).click();
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await page.getByRole('button', { name: '填入虚构示例' }).click();
  await page.getByRole('button', { name: '本地完整性检查' }).click();
  await expect(page.getByText(/本地字段完整性检查/)).toBeVisible();
  const templateDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 JSON', exact: true }).click();
  expect((await templateDownload).suggestedFilename()).toBe('项目模板.json');
  await page.getByRole('button', { name: '生成论文提纲', exact: true }).click();
  await expect(page.getByRole('heading', { name: '演示论文提纲' })).toBeVisible();
  await page.getByRole('button', { name: '生成参考论文', exact: true }).click();
  await expect(page.getByText('原创演示参考论文，项目为虚构模拟。')).toBeVisible();
  const outputDownload = page.waitForEvent('download');
  await page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: '参考写作结果', exact: true }) })
    .getByRole('button', { name: '导出结果' })
    .click();
  expect((await outputDownload).suggestedFilename()).toBe('参考论文.md');
  await page.getByRole('button', { name: '检查项目事实一致性' }).click();
  await expect(page.getByRole('heading', { name: '项目事实一致性', exact: true })).toBeVisible();
});
test('导入题库与项目模板、刷新清除', async ({ page }) => {
  await page.goto('/#/template');
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await page.locator('input[accept=".json"]').setInputFiles({
    name: 'template.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(demoTemplate)),
  });
  await expect(page.getByLabel('项目名称', { exact: true })).toHaveValue(demoTemplate.name);
  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await choose(page, '预置真题');
  await page.locator('input[accept=".json"]').setInputFiles({
    name: 'bank.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        kind: 'case',
        entries: [{ id: 'imported', label: '自编案例', source: '用户自编', question: demoCase }],
      }),
    ),
  });
  await page.getByLabel('选择案例题').selectOption('imported');
  await confirm(page);
  await expect(page.getByText('用户自编', { exact: true })).toBeVisible();
  await page.reload();
  await choose(page, '预置真题');
  await expect(page.getByLabel('选择案例题').locator('option')).toHaveCount(1);
});
test('真实模式模拟接口、单题请求、异常和取消', async ({ page }) => {
  let responseMode = 'ok';
  let requestedQuestions: number | undefined;
  let generatedSubject: string | undefined;
  await page.route('https://api.test.example/**', async (route) => {
    if (responseMode === '401' || responseMode === '404') {
      await route.fulfill({ status: Number(responseMode), body: 'error' });
      return;
    }
    if (responseMode === 'network') {
      await route.abort('failed');
      return;
    }
    if (responseMode === 'pending') await new Promise((resolve) => setTimeout(resolve, 1800));
    const request = route.request().postDataJSON() as { messages: { content: string }[] };
    const isConnection = request.messages.some((m) => m.content === 'Reply with OK.');
    const prompt = request.messages.map((m) => m.content).join('\n');
    if (prompt.includes('"subject":"软件设计师"')) generatedSubject = '软件设计师';
    let text = isConnection ? 'OK' : JSON.stringify(demoCase);
    if (prompt.includes('"answers"')) {
      requestedQuestions = 1;
      const first = demoCaseEvaluation.items[0];
      text = JSON.stringify({
        ...demoCaseEvaluation,
        total: first.score,
        maxTotal: first.maxScore,
        items: [first],
      });
      expect(prompt).not.toContain(demoCase.questions[1].prompt);
    }
    if (responseMode === 'invalid') text = '{}';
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
  await page.getByLabel('AI 服务商', { exact: true }).selectOption('custom');
  await page.getByLabel('API Base URL').fill('https://api.test.example/v1');
  await page.getByLabel('Model ID').fill('test-model');
  await page.getByLabel('API Key', { exact: true }).fill('test-only-placeholder');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: '测试真实连接' }).click();
  await expect(page.getByText('真实接口已响应 · test-model')).toBeVisible();
  for (const [mode, message] of [
    ['401', 'API Key'],
    ['404', 'Model ID'],
    ['network', 'CORS'],
  ]) {
    responseMode = mode;
    await page.getByRole('button', { name: '测试真实连接' }).click();
    await expect(page.getByRole('alert')).toContainText(message);
  }
  responseMode = 'ok';
  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await page.getByLabel('考试科目', { exact: true }).fill('软件设计师');
  await confirm(page);
  expect(generatedSubject).toBe('软件设计师');
  await page.getByLabel('问题 1 作答', { exact: true }).fill('架构设计答案');
  await page.getByRole('button', { name: '批改当前小题' }).click();
  await expect(page.locator('.score-summary')).toBeVisible();
  expect(requestedQuestions).toBe(1);
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '更换题目' }).click();
  responseMode = 'invalid';
  await page.getByRole('button', { name: '确认题目' }).click();
  await expect(page.getByRole('alert')).toContainText('title');
  responseMode = 'pending';
  await page.getByRole('button', { name: '确认题目' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '停止生成' }).click();
  await expect(page.getByRole('alert')).toContainText('已取消');
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual(
    { local: 0, session: 0 },
  );
});
test('全部页面、深色主题和移动端溢出', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const route of ['', 'case', 'essay', 'template', 'settings', 'help']) {
    await page.goto(`/#/${route}`);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (route === 'case' || route === 'essay') {
      await confirm(page);
    }
    if (route === 'template') await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
    if (testInfo.project.name === 'desktop')
      await page.screenshot({ path: `docs/screenshots/${route || 'home'}.png`, fullPage: true });
  }
  await page.getByRole('button', { name: '切换深色主题' }).click();
  await expect(page.locator('.app')).toHaveClass(/dark/);
  await page.screenshot({ path: `docs/screenshots/${testInfo.project.name}-dark.png`, fullPage: true });
  expect(errors).toEqual([]);
});
test('首页双入口并列、导航间距与正向页面文案', async ({ page }) => {
  await page.goto('/#/');
  const first = page.getByRole('link', { name: '开始案例练习', exact: true });
  const second = page.getByRole('link', { name: '进入论文训练', exact: true });
  expect(await first.getAttribute('class')).toBe(await second.getAttribute('class'));
  await expect(page.getByRole('navigation', { name: '主要导航' }).getByRole('link')).toHaveCount(4);
  await expect(page.getByRole('link', { name: '首页', exact: true })).toHaveCount(0);
  expect(
    await page.locator('.sidebar nav').evaluate((e) => parseInt(getComputedStyle(e).marginTop)),
  ).toBeGreaterThanOrEqual(22);
  await page.getByRole('link', { name: '使用帮助', exact: true }).click();
  await expect(page.locator('main')).not.toContainText(/不冒充|不保证|不代表|不属于|非官方|边界说明/);
  await expect(page.locator('main').getByRole('link', { name: '开源仓库' })).toHaveAttribute(
    'href',
    'https://github.com/wushenghao666/soft-exam-ai',
  );
});
test('本地生成取消后保持选题弹窗', async ({ page }) => {
  await page.goto('/#/essay');
  await page.getByRole('button', { name: '确认题目' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '停止生成' }).click();
  await expect(page.getByRole('alert')).toContainText('已取消');
  expect(demoDraft.stages.length).toBe(7);
});

test('演示模式隐藏模型表单、检查消息与切换保留配置', async ({ page }, testInfo) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith('https://')) requests.push(request.url());
  });
  await page.goto('/#/settings');
  await expect(page.getByLabel('API Base URL')).toHaveCount(0);
  await expect(page.getByLabel('Model ID')).toHaveCount(0);
  await expect(page.getByText('会话配置', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '检查演示模式' }).click();
  const message = page.locator('.message-bar');
  await expect(message).toBeVisible();
  await expect(message).toContainText('本地演示检查完成');
  expect(await message.evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(50);
  await page.getByRole('button', { name: '关闭消息' }).click();
  await expect(message).toHaveCount(0);
  await page.getByRole('button', { name: '检查演示模式' }).click();
  await expect(message).toContainText('本地演示检查完成');
  await page.getByRole('radio', { name: /真实模型/ }).check();
  await page.getByLabel('Model ID').fill('saved-model');
  await page.getByRole('radio', { name: /本地演示/ }).check();
  await expect(page.getByLabel('Model ID')).toHaveCount(0);
  await page.screenshot({
    path: `docs/screenshots/demo-settings-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('radio', { name: /真实模型/ }).check();
  await expect(page.getByLabel('Model ID')).toHaveValue('saved-model');
  expect(requests).toEqual([]);
});

test('案例整段题面、弹窗顶部报错与表格分题', async ({ page }, testInfo) => {
  await page.goto('/#/case');
  await choose(page, '自主输入题目');
  await page.getByRole('radio', { name: '整段文本', exact: true }).check();
  await page.getByRole('button', { name: '确认题目' }).click();
  await expect(page.getByRole('alert')).toContainText('完整题面');
  const message = page.locator('.message-bar');
  expect(await message.evaluate((element) => element.matches(':popover-open'))).toBe(true);
  const hit = await message.locator('button').evaluate((element) => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  });
  expect(hit).toBe(true);
  await page.getByRole('button', { name: '关闭消息' }).click();
  await page
    .getByLabel('完整题面', { exact: true })
    .fill(
      '# 监测系统分析\n\n监测系统按站点查询。\n\n（1）判断质量属性。\n\n| 属性 | 要求 |\n| --- | --- |\n| 性能 | 2秒 |\n\n【问题2】（12分）说明架构方案。',
    );
  await page.screenshot({
    path: `docs/screenshots/manual-text-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await confirm(page);
  await expect(page.getByRole('heading', { name: '监测系统分析', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '性能', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '下一小题' }).click();
  await expect(page.getByText('12 分', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '性能', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '批改当前小题' }).click();
  await expect(page.getByRole('alert')).toContainText('当前小题答案');
  expect(
    await page.locator('.message-bar').evaluate((element) => element.getBoundingClientRect().top),
  ).toBeLessThan(50);
});

test('整段论文题面文件导入、结构化模式切换保留', async ({ page }) => {
  await page.goto('/#/essay');
  await choose(page, '自主输入题目');
  await page.getByLabel('论文题目', { exact: true }).fill('保留的结构化题目');
  await page.getByRole('radio', { name: '整段文本', exact: true }).check();
  await page.locator('input[accept=".txt,.md"]').setInputFiles({
    name: 'essay.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from(
      '论软件架构设计\n\n架构设计支持质量属性实现。\n\n1. 介绍项目和职责。\n2. 描述设计步骤。\n3. 评价实施效果。',
    ),
  });
  await expect(page.locator('.message-bar')).toContainText('完整题面已导入');
  await page.getByRole('radio', { name: '结构化输入', exact: true }).check();
  await expect(page.getByLabel('论文题目', { exact: true })).toHaveValue('保留的结构化题目');
  await page.getByRole('radio', { name: '整段文本', exact: true }).check();
  await expect(page.getByLabel('完整题面')).toContainText('论软件架构设计');
  await confirm(page);
  await expect(page.getByRole('heading', { name: '论软件架构设计', exact: true })).toBeVisible();
  await expect(page.getByText('3. 评价实施效果。', { exact: true })).toBeVisible();
});

test('模板写作统一入口、补充弹窗与正文保留', async ({ page }, testInfo) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/#/essay');
  await confirm(page);
  await page.getByLabel('论文正文').fill('保留这份论文作答');
  await page.getByRole('tab', { name: '模板写作', exact: true }).click();
  await expect(page.getByRole('tab', { name: '项目模板', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: '参考写作', exact: true })).toHaveCount(0);
  const dialog = page.getByRole('dialog', { name: '先填写项目模板' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('整体系统架构');
  await page.screenshot({
    path: `docs/screenshots/template-required-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('button', { name: '关闭模板提示' }).click();
  await page.getByRole('button', { name: '生成参考论文', exact: true }).click();
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await expect(page.getByLabel('项目名称', { exact: true })).toBeFocused();
  await page.getByRole('button', { name: '填入虚构示例' }).click();
  await expect(page.locator('.message-bar')).toContainText('示例项目模板已填入');
  await page.getByRole('button', { name: '本地完整性检查' }).click();
  await expect(page.locator('.message-bar')).toContainText('本地完整性检查完成');
  await page.getByRole('button', { name: '生成参考论文', exact: true }).click();
  await expect(page.locator('.message-bar')).toContainText('参考论文生成完成');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('原创演示参考论文，项目为虚构模拟。')).toBeVisible();
  await page.getByRole('tab', { name: '论文作答', exact: true }).click();
  await expect(page.getByLabel('论文正文')).toHaveValue('保留这份论文作答');
});
