# 项目材料

项目根目录：`soft-exam-ai/`。本轮更新在本地运行，访问地址为 `http://127.0.0.1:5174/`。

| 材料             | 相对路径                                                                                          | 内容                                 |
| ---------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 前端源代码       | `src/`、`public/`                                                                                 | 案例、论文、模板写作、模型配置与帮助 |
| 本地版本记录     | `.git/`                                                                                           | 项目提交与修改记录                   |
| 项目介绍         | `README.md`                                                                                       | 功能、快速开始、模型配置与文档导航   |
| 维护规范         | `LICENSE`、`CONTRIBUTING.md`、`SECURITY.md`、`AGENTS.md`、`CHANGELOG.md`                          | 协议、贡献、安全与开发规范           |
| 生产构建         | `dist/`                                                                                           | `npm run build` 生成的静态网站       |
| 部署与持续集成   | `.github/workflows/`、`vercel.json`、`netlify.toml`、`public/_headers`、`docs/nginx.conf.example` | 静态部署配置与质量检查               |
| 使用手册         | `docs/USER_GUIDE.md`                                                                              | 选题弹窗、逐题作答、论文、模板与导出 |
| 技术架构         | `docs/ARCHITECTURE.md`                                                                            | 分层、数据流、Prompt 与校验          |
| 数据安全         | `docs/DATA_SECURITY.md`                                                                           | 会话状态、材料发送与导出             |
| 部署说明         | `docs/DEPLOYMENT.md`                                                                              | 本地运行及静态平台部署               |
| 创新成果材料     | `docs/INNOVATION.md`                                                                              | 背景、方案、创新点与预期价值         |
| 页面截图         | `docs/screenshots/`                                                                               | 桌面、手机、深色、弹窗与训练流程     |
| 视频分镜与解说词 | `docs/DEMO_SCRIPT.md`                                                                             | 新界面演示流程与操作路径             |
| 演示视频安排     | `docs/demo/soft-exam-ai-demo.webm`                                                                | 最终验收确认后录制新版视频           |
| 录制脚本         | `scripts/record-demo.mjs`                                                                         | 复现本地演示视频                     |
| 自动化测试       | `tests/`、`e2e/`、`scripts/verify-build.mjs`                                                      | 单元、集成、浏览器与生产构建检查     |
| 本轮测试记录     | `docs/TEST_REPORT.md`                                                                             | 实际执行的本地验收结果               |
| 历史接口测试记录 | `docs/LIVE_VERIFICATION.md`                                                                       | 此前真实接口与公开版本的历史检查     |
| 实施清单         | `docs/IMPLEMENTATION.md`                                                                          | 功能与交付状态                       |
| 内容来源         | `docs/SOURCES.md`                                                                                 | 用户提供题目、原创演示与服务商参考   |

内置题面包含一道空气质量监测案例和四道论文题；原创演示材料位于 `src/fixtures/demo.ts`。模板填写和论文生成入口为「论文训练 → 模板写作」。
