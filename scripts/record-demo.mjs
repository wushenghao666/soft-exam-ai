import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// 仅录制本地固定演示；不填写 Key、不模拟真实连接成功，不上传。
const base = process.env.DEMO_URL || 'http://127.0.0.1:5174';
const directory = resolve('docs/demo');
await mkdir(directory, { recursive: true });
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
async function caption(title, detail, seconds) {
  console.log(title);
  await page.evaluate(
    ({ title, detail }) => {
      document.getElementById('recording-caption')?.remove();
      const box = document.createElement('div');
      box.id = 'recording-caption';
      Object.assign(box.style, {
        position: 'fixed',
        bottom: '0',
        left: '0',
        right: '0',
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
    },
    { title, detail },
  );
  await page.waitForTimeout(seconds * 1000);
  await page.evaluate(() => document.getElementById('recording-caption')?.remove());
}
try {
  await page.goto(`${base}/#/`);
  await page.locator('main h1').waitFor();
  await caption(
    '智考领航 · SoftExam AI',
    '软考案例与论文的轻量学习助手。案例分析与论文训练，围绕专业备考流程展开。',
    16,
  );
  await caption(
    '从实际备考痛点出发',
    '案例答案难核对、论文反馈慢、已有项目难适配新主题。平台提供结构化学习流程。',
    14,
  );
  await page.getByRole('link', { name: '模型配置', exact: true }).click();
  await page.locator('main h1').waitFor();
  await caption(
    'BYOK · 自主选择模型',
    '真实模式需填写自己的兼容 API、模型和 Key，确认数据风险后测试。视频不调用付费接口。',
    17,
  );
  await page.getByLabel('API Base URL').scrollIntoViewIfNeeded();
  await caption(
    '内存状态与安全边界',
    '不保存密钥；只使用公开、脱敏或获授权的学习材料。浏览器直连受服务商 CORS 策略限制。',
    14,
  );
  await page.getByRole('link', { name: '案例分析', exact: true }).click();
  await page.getByRole('button', { name: '填入所选题目', exact: true }).click();
  await page.getByRole('cell', { name: '可用性', exact: true }).waitFor();
  await caption(
    '内置真题 · 直接进入练习',
    '空气质量监测案例保留完整需求和表格；论文内置数据湖、AI 运维、幻觉应对与 RAG 四道题。',
    10,
  );
  await page.getByRole('button', { name: '加载演示案例' }).click();
  await page.getByRole('button', { name: '开始自主作答' }).waitFor();
  await page.locator('main').scrollIntoViewIfNeeded();
  await caption(
    '案例模拟命题',
    '真实模式可按知识点命题；当前仅加载原创固定模拟案例，答案默认折叠，鼓励先独立作答。',
    16,
  );
  await page.getByRole('button', { name: '开始自主作答' }).click();
  await page.getByRole('button', { name: '填入示例作答' }).click();
  await page.getByLabel(/问题 1 作答/).scrollIntoViewIfNeeded();
  await caption(
    '自主作答 / 已授权题面',
    '可手动输入小题与分值、导入文本或授权 JSON 题库。导入解析在本地，不自动调用 AI。',
    14,
  );
  await page.getByRole('button', { name: '加载演示批改' }).click();
  await page.locator('.score-summary').waitFor();
  await page.locator('.score-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/case-grading.png', fullPage: true });
  await caption(
    '逐题评价与技术解释',
    '固定演示 18 / 25 分：展示得分点、遗漏、扣分原因和修改建议。非官方评分，不评价任意新答案。',
    18,
  );
  await page.getByRole('tab', { name: '参考答案', exact: true }).click();
  await page.getByRole('heading', { name: '参考答案与解析' }).scrollIntoViewIfNeeded();
  await caption(
    '参考答案不止结论',
    '开放性答案应说明合理变式、技术原理与常见错误；信息不足要提示，不补造关键题目事实。',
    12,
  );
  await page.getByRole('link', { name: '论文训练', exact: true }).click();
  await page.getByRole('button', { name: '加载演示论文题' }).click();
  await page.getByRole('button', { name: '开始自主写作', exact: true }).click();
  await page.getByRole('button', { name: '填入示例论文', exact: true }).click();
  await page.getByRole('button', { name: '加载演示论文评价' }).click();
  await page.locator('.score-summary').waitFor();
  await page.locator('.score-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/essay-grading.png', fullPage: true });
  await caption(
    '论文多维评价',
    '结合原文评价切题性、技术论述、项目实践与结构，提供段落批注。此处是固定示例评价。',
    18,
  );
  await page.getByRole('tab', { name: '项目模板', exact: true }).click();
  await page.getByRole('button', { name: '填入虚构示例', exact: true }).click();
  await page.getByRole('button', { name: '本地完整性检查' }).click();
  await page.screenshot({ path: 'docs/screenshots/template-filled.png', fullPage: true });
  await caption(
    '项目模板 · 复用你的项目经验',
    '分组填写 34 个字段，明确材料真实性；支持自由文本提取、检查、JSON 与 Markdown 导出。',
    17,
  );
  await page.getByRole('link', { name: '按模板写参考论文' }).click();
  await page.getByRole('button', { name: '生成论文提纲', exact: true }).click();
  await page.getByRole('heading', { name: '演示论文提纲' }).waitFor();
  await caption(
    '先分析支撑性，再组织论文',
    '结构化结果展示命题分析、材料匹配、信息缺口和提纲。演示只对应内置虚构项目。',
    15,
  );
  await page.getByRole('button', { name: '生成完整参考论文', exact: true }).click();
  await page.getByText('原创演示参考论文，项目为虚构模拟。').waitFor();
  await page.getByRole('heading', { name: '论软件架构演化及其应用' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/essay-reference.png', fullPage: true });
  await caption(
    '模板约束下的参考写作',
    '不擅自增加真实项目事实、性能指标或个人贡献。材料缺失标注待补充，AI 复核后仍需人工核对。',
    18,
  );
  await page.getByRole('button', { name: '导出结果' }).click();
  await caption(
    '导出与轻量部署',
    '结果主动导出到本地；React 静态站点无需数据库。刷新清除本次状态，未来可扩展错题集与加密存储。',
    14,
  );
  await page.getByRole('link', { name: '首页', exact: true }).click();
  await caption(
    'AI 赋能学习，助力专业成长',
    '源码、测试与交付材料已公开，GitHub Pages 已发布。使用者自行配置模型，静态部署轻量便捷。',
    14,
  );
} finally {
  await context.close();
  await video.saveAs(resolve(directory, 'soft-exam-ai-demo.webm'));
  const original = await video.path();
  // 去除录制框架的重复随机名文件，仅保留同内容的命名交付文件。
  if (original !== resolve(directory, 'soft-exam-ai-demo.webm')) await video.delete();
  await browser.close();
}
if (errors.length) throw new Error(`录制期间页面错误：${errors.join('; ')}`);
console.log('已录制本地演示：docs/demo/soft-exam-ai-demo.webm（中文字幕，无配音）');
