# 智考领航 · SoftExam AI

基于大语言模型的软考智能备考辅助平台。首期面向高级系统架构设计师，提供案例分析与论文的专业训练流程。

**纯前端 · BYOK · 无需登录 · 无持久存储。** 用户自主配置兼容 AI 服务；页面默认提供明确标记的本地演示。不是农业银行官方产品，不使用其官方标识，不保证考试通过。

[在线体验](https://wushenghao666.github.io/soft-exam-ai/) · [开源仓库](https://github.com/wushenghao666/soft-exam-ai) · [交付材料索引](docs/DELIVERABLES.md) · [真实接口与公网验收](docs/LIVE_VERIFICATION.md)

![学习工作台](docs/screenshots/home.png)

## 为什么做这个项目

备考时，案例参考答案有时不够完整，完成作答后缺少及时、具体的反馈；论文评价和项目背景适配也缺少轻量工具。本项目将命题、自主作答、结构化模拟批改和参考答案整合在同一学习空间，支持基于个人项目模板生成不同主题的参考论文。

尚未进行用户效果实验，不宣称通过率、经济收益或已推广人数。AI 服务费用由用户所选服务商收取，平台自身不设付费功能。

## 已实现

| 模块         | 功能                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| 案例分析     | 知识点模拟命题、手动题面与分值、TXT/MD 导入、逐题作答、估算评分、得分点/遗漏/解释、参考答案、复制/导出  |
| 论文训练     | 模拟论文题、完整要求录入、摘要/正文、75 分自定模拟规则、多维评价、原文批注、修改建议                    |
| 项目模板     | 34 个分组字段、真实性标记、自由文本 AI 提取、本地完整性检查、AI 检查/优化、JSON 导入导出、Markdown 导出 |
| 模板参考写作 | 提纲、完整论文、指定章节、段落重写、缺口识别、项目事实一致性 AI 复核                                    |
| 题库         | 原创示例一键填入、授权题库 JSON 内存导入、来源/年份声明、下拉选题                                       |
| 模型         | OpenAI Compatible Chat Completions、配置校验、真实连接测试、SSE、取消/超时、一次格式修复、用量展示      |
| 产品         | 桌面双栏、手机单栏、明暗主题、Hash 路由、错误/空状态、结果替换确认                                      |

内置题目全部为原创模拟。**未内置未经授权的完整历年真题**；你可以导入有权使用的真题材料。题库声明的来源/年份不代表平台独立认证。

![案例评价](docs/screenshots/case-grading.png)

## 快速开始

建议 Node.js 24 LTS 与 npm，当前锁定依赖在 Node 24.12.0 下验证。

```sh
npm ci
npm run dev
```

终端会显示实际地址（默认 127.0.0.1:5173，端口占用时可能变化）。默认本地演示无需 API Key。不要直接用 `file://` 打开产物，须通过静态 HTTP 服务访问。

```sh
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

普通安装也可使用 `npm install`；复现验收优先 `npm ci`。

## 真实 AI 配置

进入「模型配置」→ 选择真实模型 → 填写 Base URL、Model ID、Key → 选择请求参数类型 → 确认数据风险 → 测试真实连接。

提供 DeepSeek、OpenAI、通义千问/百炼、Ollama 和自定义预设。接口以实际账户和官方文档为准；百炼需复制工作空间/地域对应地址。Gemini 原生接口及其他非兼容协议未实现，不能直接当兼容 API 使用。

服务商必须允许浏览器跨域调用。连接失败可能由网络、CORS、权限、模型、请求参数或地址引起，平台不提供公共代理，不绕过浏览器策略。HTTPS 站点访问本机模型还可能需要浏览器本地网络权限。

模型可能额外计费；格式修复最多一次。API Key 默认只在页面内存，不进环境变量、不随站点部署。

2026-12-11 实测配置：选择「自定义兼容接口」，Base URL 为 `https://llmapi.paratera.com/v1`，Model ID 为 `DeepSeek-V4.1-Flash`，标准请求参数，超时 300 秒。简短单题在最大输出 Token 32768 时完成命题与批改，虚构模板参考论文也完成；32768 是此次测试的上限设置，不是所有任务必需的额度或费用保证。较低输出上限曾导致截断，轻量模型曾缺失字段，详见验收报告。密钥由使用者自行填写，仓库不提供任何公共 Key。

## 安全说明

数据流：浏览器 → 用户配置的 AI 服务商。无项目方后端、统计脚本或远程存储。

不要填写客户信息、账户数据、生产配置、内部密钥、未公开系统架构或未授权内部文档。只使用公开、脱敏、获授权或明确虚构的项目材料。

内存保存不等于密钥绝对安全：本机开发者工具、恶意扩展或恶意程序仍可能读取。建议低权限、低额度的独立 Key。刷新/关闭后清空所有状态，重要结果请主动导出。

## 测试与录制

```sh
# Windows 测试使用已安装 Microsoft Edge；仍需录制依赖
npx playwright install ffmpeg
npm run test:e2e

# Linux/CI
npx playwright install --with-deps chromium

# 先启动 5174 开发服务，再录制中文字幕演示（无配音）
npm run dev -- --port 5174
npm run demo:record
```

浏览器测试覆盖桌面/手机、主要流程、异常、取消、刷新清除与无水平溢出。详见 [实际验收记录](docs/TEST_REPORT.md)。模拟接口验证不能替代有权限的真实付费模型验收。

## 静态部署

产物为 `dist/`，无需数据库和服务端。已提供 GitHub Pages 手动发布工作流、Netlify/Cloudflare `_headers`、Vercel 配置、Nginx 示例和 [部署手册](docs/DEPLOYMENT.md)。

GitHub Pages 子路径：

```powershell
$env:VITE_BASE_PATH = "/soft-exam-ai/"
npm run build
Remove-Item Env:VITE_BASE_PATH
```

使用 HashRouter，子页面刷新不需服务器重写。项目所有者已授权公开发布，GitHub Pages 已部署并验证公网六个页面与刷新；当前发布状态和访问地址见 [公网验收](docs/LIVE_VERIFICATION.md)。后续更新仍需手动触发 Pages 工作流。

## 架构与文档

React / TypeScript 严格模式 / Vite / React Router / Context / Zod / Lucide / React Markdown / Vitest / Playwright。为保持轻量，未引入后端、Tailwind、复杂 AI 框架和非必要状态库。

```text
src/pages         六个业务页面
src/components    公共交互与结构化结果
src/stores        当前会话内存
src/prompts       专业任务与事实约束
src/services/ai   直连、流式、修复、语义校验
src/schemas       结构及分值校验、模板、授权题库
src/constants     知识点分类、自定模拟评分规则
src/fixtures      明确标记的原创演示
tests / e2e       单元集成 / 浏览器验证
docs / scripts    手册、申报、截图、演示视频及录制脚本
```

- [用户手册](docs/USER_GUIDE.md)
- [技术架构](docs/ARCHITECTURE.md)
- [数据安全](docs/DATA_SECURITY.md)
- [部署说明](docs/DEPLOYMENT.md)
- [创新成果申报材料](docs/INNOVATION.md)
- [3–5 分钟演示脚本](docs/DEMO_SCRIPT.md)
- [服务商及内容来源](docs/SOURCES.md)
- [交付材料索引](docs/DELIVERABLES.md)
- [真实接口与公网验收](docs/LIVE_VERIFICATION.md)
- [贡献指南](CONTRIBUTING.md) · [安全政策](SECURITY.md) · [更新记录](CHANGELOG.md)
- [本地演示视频](docs/demo/soft-exam-ai-demo.webm)（中文字幕、无配音）

## 边界与后续

无账户、历史记录、错题集、收费、数据库、RAG 或多智能体。已完成有限真实接口与公网验证，但未开展模型评分稳定性、大规模用户效果或完整考试长度评测；未取得完整历年试题转载权。论文事实约束依靠 Prompt、结构校验与 AI 复核，不能完全消除幻觉，必须人工核对。目标字数是写作指引，不是硬性保证。

可后续评估本地加密存储、错题集、多模板、多模型评分一致性、授权真题库和更多考试科目。扩展不应增加第一版运维负担。

## 许可证与发布

仓库按已包含的 [MIT License](LICENSE) 公开。用户已明确授权发布，但这不代表取得单位官方产品身份或完成单位内部审批；署名、单位流程和材料权利仍由项目所有者负责。用户自行导入的第三方材料不自动适用本项目 MIT 协议。
