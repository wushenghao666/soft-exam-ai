# 智考领航 · SoftExam AI

基于大语言模型的软考智能备考辅助平台，面向所有软考考生，提供案例分析与论文训练。

**纯前端 · BYOK · 静态部署**

[在线体验](https://wushenghao666.github.io/soft-exam-ai/) · [开源仓库](https://github.com/wushenghao666/soft-exam-ai)

![首页](docs/screenshots/home.png)

## 项目介绍

智考领航将智能命题、自主作答、结构化批改和参考答案整合为完整的备考流程，帮助考生理解知识点、改进答题表达。用户可填写软考科目，结合知识点与自定义要求开展训练。论文训练支持填写个人项目模板，将项目背景、技术架构和实践经验复用于不同论文主题。

## 核心功能

| 模块     | 功能                                                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 案例分析 | 按知识点模拟命题、真题选题、结构化与整段题面输入、TXT/Markdown 导入、逐题作答、AI 模拟评分、得分点分析、参考答案、复制与导出 |
| 论文训练 | 模拟命题、真题选题、摘要与正文编辑、自定义评分规则、多维评价、原文批注、修改建议                                             |
| 模板写作 | 同页填写 34 个项目字段、自由文本 AI 提取、完整性与一致性检查、模板导入导出、论文提纲、参考论文、章节生成与段落优化           |
| 模型配置 | OpenAI Compatible 接口、服务商预设、连接测试、流式输出、取消与超时、结构化输出修复、用量展示                                 |
| 使用体验 | 三来源选题弹窗、宽幅单栏作答、案例左右切题、侧栏收起、明暗主题、本地演示、顶部操作消息、模板填写引导与结果替换确认           |

内置一道空气质量监测案例题，以及数据湖、AI 运维、大模型幻觉、检索增强生成四道论文题。「论文训练 → 模板写作」整合模板编辑与论文生成；首次使用时弹窗引导补充项目名称、建设背景、本人角色和整体架构。两类题目均支持结构化表单与整段题面输入。

## 当前版本更新 · 2026-12-14

- 平台面向所有软考考生，AI 出题支持填写考试科目，论文主题支持自由输入与常用主题选择。
- 案例和论文通过大弹窗选择「AI 出题」「自主输入题目」「预置真题」。
- 作答采用宽幅单栏布局，案例逐个小题切换、批改和生成参考答案，导航支持收起。
- 自主输入支持结构化表单、整段文本以及 TXT/Markdown 文件导入。
- 「模板写作」在同一页面完成项目材料填写、检查、提纲和参考论文生成，弹窗引导补齐核心字段。
- 本地演示模式展示演示检查入口，真实模型模式展示接口配置表单。
- 检查、生成、导入导出和错误通过顶部消息或弹窗反馈。

![案例逐题作答与评价](docs/screenshots/case-result-desktop.png)

![模板写作](docs/screenshots/essay-template-desktop.png)

## 在线使用

1. 打开 [在线体验](https://wushenghao666.github.io/soft-exam-ai/)，在「模型配置」检查本地演示，或配置自己的 AI 接口并测试连接。
2. 进入「案例分析」或「论文训练」，选择题目来源并确认题目。
3. 在作答页面编辑答案，进行批改或生成参考答案；案例通过左右按钮切换小题。
4. 在「论文训练 → 模板写作」填写项目模板，选择论文题目并生成提纲或参考论文。
5. 通过复制、导出保存题目、作答和生成结果。

## 快速开始

开发环境：Node.js 24 与 npm。

```sh
npm ci
npm run dev
```

通过终端显示的地址访问平台，默认地址为 `http://127.0.0.1:5173/`。本地演示可直接体验案例和论文训练流程。

使用固定端口启动：

```sh
npm run dev -- --port 5174 --strictPort
```

访问 `http://127.0.0.1:5174/`。

```sh
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

也可使用 `npm install` 安装依赖，`npm ci` 使用锁定版本安装。

## AI 模型配置

进入「模型配置」，本地演示模式提供演示检查入口；切换真实模型后显示服务商、API Base URL、Model ID、API Key 及请求参数。确认数据发送后点击连接测试，检查结果在页面顶部显示。

支持 DeepSeek、OpenAI、通义千问/百炼、Ollama 和自定义 OpenAI Compatible 服务。百炼地址按工作空间和地域填写；所选服务商需支持浏览器跨域请求。本机模型按浏览器提示授予本地网络访问权限。

连接成功后，可使用智能命题、批改、参考答案、模板提取和模板写作。

## 数据与导出

AI 请求由浏览器直接发送至用户配置的服务商。训练材料使用公开、脱敏、获授权或模拟项目内容。

题目、答案、批改结果和参考论文支持复制及本地导出；项目模板支持 JSON 导入导出与 Markdown 导出。

## 测试

```sh
# Windows 使用已安装的 Microsoft Edge
npm run test:e2e

# Linux / CI 浏览器环境
npx playwright install --with-deps chromium
npm run test:e2e
```

自动化测试覆盖案例、论文、模板、模型配置、导入导出、取消与异常处理，以及桌面、手机和深色主题。

2026-12-14 本地复核：类型检查、Lint、77 项单元与集成测试、34 项桌面与手机端流程、GitHub Pages 子路径生产构建均通过。

测试报告见 [本地测试报告](docs/TEST_REPORT.md)，页面截图位于 `docs/screenshots/`。演示操作路径与解说词见 [演示脚本](docs/DEMO_SCRIPT.md)。

## 静态部署

生产构建产物位于 `dist/`，可部署到 GitHub Pages、Cloudflare Pages、Vercel、Netlify 或 Nginx。

GitHub Pages 子路径构建：

```powershell
$env:VITE_BASE_PATH = "/soft-exam-ai/"
npm run build
Remove-Item Env:VITE_BASE_PATH
```

路由采用 HashRouter，支持子页面刷新。GitHub Pages 通过 `.github/workflows/pages.yml` 手动发布：

```sh
gh workflow run pages.yml --repo wushenghao666/soft-exam-ai --ref main
```

工作流完成后访问 [在线体验](https://wushenghao666.github.io/soft-exam-ai/)。其他平台配置见 [部署手册](docs/DEPLOYMENT.md)。

## 架构与文档

技术栈：React、TypeScript、Vite、React Router、Context、Zod、Lucide、React Markdown、Vitest、Playwright。

```text
src/pages         首页、案例、论文、模板、模型配置与帮助
src/components    公共交互与结构化结果展示
src/stores        当前会话状态
src/prompts       专业任务与项目事实约束
src/services/ai   接口直连、流式输出、格式修复与语义校验
src/schemas       结构、分值、模板与题库校验
src/constants     知识点分类与模拟评分规则
src/fixtures      内置题目与原创演示
tests / e2e       单元、集成与浏览器测试
docs / scripts    手册、申报材料、截图、视频与辅助脚本
```

- [用户手册](docs/USER_GUIDE.md)
- [技术架构](docs/ARCHITECTURE.md)
- [数据安全](docs/DATA_SECURITY.md)
- [部署说明](docs/DEPLOYMENT.md)
- [创新成果申报材料](docs/INNOVATION.md)
- [演示脚本](docs/DEMO_SCRIPT.md)
- [服务商及内容来源](docs/SOURCES.md)
- [贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md)

## 后续方向

本地加密存储、错题集、多项目模板、多模型评分一致性分析、真题库扩展和更多题型训练。

## 开源协议

[MIT License](LICENSE)
