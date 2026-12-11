# 智考领航 · SoftExam AI

基于大语言模型的软考智能备考辅助平台，面向高级系统架构设计师，提供案例分析与论文训练。

**纯前端 · BYOK · 静态部署**

[在线体验](https://wushenghao666.github.io/soft-exam-ai/) · [开源仓库](https://github.com/wushenghao666/soft-exam-ai)

![首页](docs/screenshots/home.png)

## 项目介绍

智考领航将智能命题、自主作答、结构化批改和参考答案整合为完整的备考流程，帮助考生理解知识点、改进答题表达。论文训练支持填写个人项目模板，将项目背景、技术架构和实践经验复用于不同论文主题。

## 核心功能

| 模块         | 功能                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| 案例分析     | 按知识点模拟命题、真题选题、手动录入、TXT/Markdown 导入、逐题作答、AI 模拟评分、得分点分析、参考答案、复制与导出 |
| 论文训练     | 模拟命题、真题选题、摘要与正文编辑、自定义评分规则、多维评价、原文批注、修改建议                                 |
| 论文项目模板 | 34 个分组字段、自由文本 AI 提取、完整性检查、AI 检查与优化、JSON 导入导出、Markdown 导出                         |
| 模板参考写作 | 论文提纲、完整参考论文、指定章节生成、段落重写、材料匹配分析、项目事实一致性检查                                 |
| 模型配置     | OpenAI Compatible 接口、服务商预设、连接测试、流式输出、取消与超时、结构化输出修复、用量展示                     |
| 使用体验     | 桌面双栏、手机单栏、明暗主题、本地演示、结果替换确认                                                             |

内置一道空气质量监测案例题，以及数据湖、AI 运维、大模型幻觉、检索增强生成四道论文题。项目模板位于「论文训练 → 项目模板」，参考写作与模板编辑在同一模块中完成。

![案例评价](docs/screenshots/case-grading.png)

## 快速开始

开发环境：Node.js 24 与 npm。

```sh
npm ci
npm run dev
```

通过终端显示的地址访问平台，默认地址为 `http://127.0.0.1:5173/`。本地演示可直接体验案例和论文训练流程。

```sh
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

也可使用 `npm install` 安装依赖，`npm ci` 使用锁定版本安装。

## AI 模型配置

进入「模型配置」，选择服务商并填写 API Base URL、Model ID 和 API Key，设置请求参数，确认数据发送后点击连接测试。

支持 DeepSeek、OpenAI、通义千问/百炼、Ollama 和自定义 OpenAI Compatible 服务。百炼地址按工作空间和地域填写；所选服务商需支持浏览器跨域请求。本机模型按浏览器提示授予本地网络访问权限。

连接成功后，可使用智能命题、批改、参考答案、模板提取和模板参考写作。

## 数据与导出

AI 请求由浏览器直接发送至用户配置的服务商。训练材料使用公开、脱敏、获授权或模拟项目内容。

题目、答案、批改结果和参考论文支持复制及本地导出；项目模板支持 JSON 导入导出与 Markdown 导出。

## 测试与演示录制

```sh
# Windows 使用已安装的 Microsoft Edge
npx playwright install ffmpeg
npm run test:e2e

# Linux / CI 浏览器环境
npx playwright install --with-deps chromium

# 启动开发服务后，在另一终端运行录制
npm run dev -- --port 5174
npm run demo:record
```

自动化测试覆盖案例、论文、模板、模型配置、导入导出、取消与异常处理，以及桌面、手机和深色主题。

录制脚本输出 `docs/demo/soft-exam-ai-demo.webm`，包含实际浏览器操作与中文字幕。

## 静态部署

生产构建产物位于 `dist/`，可部署到 GitHub Pages、Cloudflare Pages、Vercel、Netlify 或 Nginx。

GitHub Pages 子路径构建：

```powershell
$env:VITE_BASE_PATH = "/soft-exam-ai/"
npm run build
Remove-Item Env:VITE_BASE_PATH
```

路由采用 HashRouter，支持子页面刷新。GitHub Pages 通过 `.github/workflows/pages.yml` 手动发布；其他平台配置见 [部署手册](docs/DEPLOYMENT.md)。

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
- [演示视频](docs/demo/soft-exam-ai-demo.webm)
- [服务商及内容来源](docs/SOURCES.md)
- [贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md)

## 后续方向

本地加密存储、错题集、多项目模板、多模型评分一致性分析、真题库扩展和更多软考科目。

## 开源协议

[MIT License](LICENSE)
