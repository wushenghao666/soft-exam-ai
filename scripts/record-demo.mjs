import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// 使用全新浏览器上下文录制本地演示材料。
const base = process.env.DEMO_URL || 'http://127.0.0.1:5174';
const captionSeconds = Math.max(1, Math.min(30, Number(process.env.DEMO_HOLD_SECONDS) || 15));
const directory = resolve('docs/demo');
await mkdir(directory, { recursive: true });
await mkdir(resolve('docs/screenshots'), { recursive: true });
const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: { dir: directory, size: { width: 1440, height: 1000 } },
});
const page = await context.newPage();
page.on('dialog', (dialog) => dialog.accept());
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const video = page.video();
let completed = false;
async function caption(title, detail, seconds = captionSeconds) {
  console.log(title);
  await page.evaluate(
    ({ title, detail }) => {
      document.getElementById('recording-caption')?.remove();
      const box = document.createElement('div');
      box.id = 'recording-caption';
      box.popover = 'manual';
      Object.assign(box.style, {
        position: 'fixed',
        inset: 'auto 0 0',
        width: '100%',
        margin: '0',
        border: '0',
        zIndex: '99999',
        background: '#113d34',
        color: 'white',
        padding: '18px 32px',
        fontFamily: 'Microsoft YaHei, sans-serif',
        pointerEvents: 'none',
        borderTop: '3px solid #65c6a1',
      });
      const heading = document.createElement('strong');
      heading.textContent = title;
      heading.style.fontSize = '22px';
      const body = document.createElement('div');
      body.textContent = detail;
      body.style.marginTop = '8px';
      body.style.fontSize = '17px';
      box.append(heading, body);
      document.body.append(box);
      box.showPopover();
    },
    { title, detail },
  );
  await page.waitForTimeout(seconds * 1000);
  await page.evaluate(() => document.getElementById('recording-caption')?.remove());
}
async function confirmTopic() {
  await page.getByRole('button', { name: '确认题目', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
async function expandNavigation() {
  const button = page.getByRole('button', { name: '展开导航栏' });
  if (await button.count()) await button.click();
}
try {
  await page.goto(`${base}/#/`);
  await page.locator('main h1').waitFor();
  await caption('智考领航 · SoftExam AI', '案例分析与论文训练并列，连接知识理解、作答反馈与项目经验。');
  await caption('围绕实际备考需求', '核对案例答题要点，获取论文评价，将已有项目经验用于新的论文主题。');

  await page.getByRole('link', { name: '模型配置', exact: true }).click();
  await page.locator('main h1').waitFor();
  await caption('自主选择模型', '配置兼容 API、模型与密钥，确认材料发送后开展训练。本视频使用本地演示模式。');
  await page.getByLabel('API Base URL').scrollIntoViewIfNeeded();
  await caption('轻量前端 · 即开即用', '浏览器直接连接所选服务商。题目、作答和项目模板可主动导出到本地。');

  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await page.getByRole('radio', { name: /预置真题/ }).check();
  await caption('一个弹窗，三种选题方式', 'AI出题、自主输入题目和预置真题，在同一个选题弹窗中确认。');
  await confirmTopic();
  await page.getByRole('cell', { name: '可用性', exact: true }).waitFor();
  await page.locator('.case-background').scrollIntoViewIfNeeded();
  await caption('空气质量监测案例', '完整背景和十三项系统需求宽幅展示，小题采用单栏作答。');
  await page.getByRole('button', { name: '收起导航栏' }).click();
  await page.getByRole('button', { name: '下一小题' }).click();
  await page.locator('.question-panel').scrollIntoViewIfNeeded();
  await caption(
    '左右切换，专注当前小题',
    '当前显示第二小题，分析性能场景六要素。侧栏可完全收起，扩大阅读空间。',
  );

  await page.getByRole('button', { name: '更换题目' }).click();
  await page.getByRole('radio', { name: /AI出题/ }).check();
  await confirmTopic();
  await page.getByRole('button', { name: '使用示例作答', exact: true }).click();
  await page.getByLabel('问题 1 作答', { exact: true }).scrollIntoViewIfNeeded();
  await caption(
    '知识点模拟命题与自主作答',
    '按知识领域组织模拟题，填写当前小题答案。这里使用原创社区平台演示案例。',
  );
  await page.getByRole('button', { name: '批改当前小题', exact: true }).click();
  await page.locator('.score-summary').waitFor();
  await page.locator('.score-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/case-grading.png', fullPage: true });
  await caption('逐题评价与技术解释', '当前小题展示 AI 模拟评分、已覆盖与待补充得分点、技术解释和修改建议。');
  await page.getByRole('button', { name: '生成当前小题参考答案', exact: true }).click();
  await page.getByRole('heading', { name: '问题 1 · 参考答案', exact: true }).scrollIntoViewIfNeeded();
  await caption(
    '当前题的参考答案',
    '一个生成入口对应当前小题，展示参考答案、评分要点与解析，便于核对答题思路。',
  );

  await expandNavigation();
  await page.getByRole('link', { name: '论文训练', exact: true }).click();
  await confirmTopic();
  await page.getByRole('button', { name: '使用示例论文', exact: true }).click();
  await page.getByRole('button', { name: '批改论文', exact: true }).click();
  await page.locator('.score-summary').waitFor();
  await page.locator('.score-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/essay-grading.png', fullPage: true });
  await caption('论文多维评价', '示例论文评价 59 / 75，结合原文分析切题性、技术论述、项目实践与重点段落。');

  await page.getByRole('tab', { name: '模板写作', exact: true }).click();
  await page.getByRole('button', { name: '填写项目模板', exact: true }).click();
  await page.getByRole('button', { name: '填入虚构示例', exact: true }).click();
  await page.getByRole('button', { name: '本地完整性检查' }).click();
  await page.getByRole('heading', { name: '项目模板', exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/template-filled.png', fullPage: true });
  await caption(
    '模板与写作在同页完成',
    '整理背景、职责、业务、技术与实施经验，支持三十四个字段、材料检查和导入导出。',
  );
  await page.getByRole('button', { name: '生成论文提纲', exact: true }).click();
  await page.getByRole('heading', { name: '演示论文提纲' }).scrollIntoViewIfNeeded();
  await caption(
    '先分析材料，再组织提纲',
    '依据论述要求匹配项目材料，识别需要补充的内容，组织论文结构和各部分写作重点。',
  );
  await page.getByRole('button', { name: '生成参考论文', exact: true }).click();
  await page.getByText('原创演示参考论文，项目为虚构模拟。').waitFor();
  await page
    .getByRole('heading', { name: '论软件架构演化及其应用', exact: true })
    .last()
    .scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/essay-reference.png', fullPage: true });
  await caption(
    '围绕项目事实生成参考论文',
    '按模板展开技术论述，保留项目名称、角色和技术栈，展示材料需求与项目事实一致性复核。',
  );
  const downloaded = page.waitForEvent('download');
  await page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: '参考写作结果', exact: true }) })
    .getByRole('button', { name: '导出结果', exact: true })
    .click();
  await downloaded;
  await page.locator('.brand').click();
  await page.locator('main h1').waitFor();
  await caption(
    'AI 赋能学习，助力专业成长',
    '成果可导出，源码和文档便于自主维护。纯前端与 BYOK 让专业备考流程更轻量。',
  );
  if (errors.length) throw new Error(`录制期间页面错误：${errors.join('; ')}`);
  completed = true;
} finally {
  await context.close();
  if (completed) await video.saveAs(resolve(directory, 'soft-exam-ai-demo.webm'));
  await video.delete();
  await browser.close();
}
console.log('已录制本地演示：docs/demo/soft-exam-ai-demo.webm（中文字幕）');
