# 交付材料索引

项目根目录：`soft-exam-ai/`。所有用户 API Key 均不属于交付材料。

在线体验：https://wushenghao666.github.io/soft-exam-ai/ 。公开仓库：https://github.com/wushenghao666/soft-exam-ai 。

| 交付项                            | 相对路径                                                                    | 说明                                             |
| --------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| 完整前端源码                      | `src/`、`public/`                                                           | 案例、论文、模板、模型配置及帮助                 |
| 本地 Git 仓库                     | `.git/`                                                                     | 分阶段提交；不随 GitHub 文件列表展示             |
| 开源入口说明                      | `README.md`                                                                 | 项目介绍、安装、功能、安全与文档导航             |
| 许可证与维护规范                  | `LICENSE`、`CONTRIBUTING.md`、`SECURITY.md`、`AGENTS.md`、`CHANGELOG.md`    | MIT、贡献、安全政策、后续维护                    |
| 生产静态产物                      | `dist/`                                                                     | 执行 `npm run build` 生成；不提交 Git            |
| GitHub Pages 发布配置             | `.github/workflows/pages.yml`                                               | 手动运行，子路径构建、测试、部署                 |
| 持续集成配置                      | `.github/workflows/ci.yml`                                                  | 自动质量检查                                     |
| 其他静态部署配置                  | `vercel.json`、`netlify.toml`、`public/_headers`、`docs/nginx.conf.example` | 无后端、无部署 Key                               |
| 用户使用手册                      | `docs/USER_GUIDE.md`                                                        | 模型配置、案例、论文、模板、导出                 |
| 技术架构说明                      | `docs/ARCHITECTURE.md`                                                      | 分层、数据流、Prompt、结构化校验                 |
| 数据安全说明                      | `docs/DATA_SECURITY.md`                                                     | 内存状态、第三方发送、脱敏要求                   |
| 部署说明                          | `docs/DEPLOYMENT.md`                                                        | Pages 和其他静态平台                             |
| 创新成果申报材料                  | `docs/INNOVATION.md`                                                        | 建设背景、创新点、预期效益、推广                 |
| 页面演示截图                      | `docs/screenshots/`                                                         | 实际浏览器生成；不含真实 Key                     |
| 演示脚本与解说词                  | `docs/DEMO_SCRIPT.md`                                                       | 分镜、操作路线、解说                             |
| 演示视频                          | `docs/demo/soft-exam-ai-demo.webm`                                          | 3 分 47 秒，中文字幕，无音轨                     |
| 视频录制脚本                      | `scripts/record-demo.mjs`                                                   | 可复现原创演示                                   |
| 自动化测试源码                    | `tests/`、`e2e/`、`scripts/verify-build.mjs`                                | 单元、集成、浏览器、生产构建                     |
| 本地验收结果                      | `docs/TEST_REPORT.md`                                                       | 58 项单元/集成、16 项浏览器测试及边界            |
| 真实接口及公网验收                | `docs/LIVE_VERIFICATION.md`                                                 | Paratera 真实测试、公网访问与已知限制            |
| 实施清单                          | `docs/IMPLEMENTATION.md`                                                    | 实施状态与未完成审批                             |
| 内容与服务商来源                  | `docs/SOURCES.md`                                                           | 原创题、授权题库及接口参考                       |
| Git 传输受限时的官方 API 发布工具 | `scripts/publish-api.mjs`                                                   | 使用现有 gh 登录态，仅内存读取凭据，核对对象哈希 |

`node_modules/`、`test-results/`、`playwright-report/` 是依赖或运行生成目录，不是源码交付必需部分。公开仓库不包含用户密钥、作答或项目模板历史。

完整历年真题未预置：目前使用原创模拟题，并支持用户导入有使用权限的题库。官方考试要求、单位审批、材料权利与 AI 内容质量仍需人工核对。
