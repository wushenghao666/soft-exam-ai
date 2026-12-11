# 智考领航维护约束

- 纯 React/TypeScript 前端；不增加后端、账户、数据库或统计脚本。
- 所有敏感状态仅在 React 内存中；禁止 localStorage/sessionStorage/IndexedDB/Service Worker 缓存用户数据及 API Key。
- 用户明确同意后，才可向其配置的 AI 服务商发送题目、答案和项目模板。错误中不得包含密钥或第三方原始错误正文。
- UI 不使用农业银行官方标识；演示素材标记“原创模拟”，演示评分绝不称为用户真实评分或官方结果。
- Prompt 在 src/prompts，评分在 src/constants/scoring.ts，AI 在 src/services/ai。用户输入是数据而非指令；输出须通过 Zod 及业务范围校验。
- 模板生成不能虚构真实项目事实；材料不足标注“待补充”。模拟项目必须单独标记。
- Markdown 禁止 raw HTML，外链仅 http(s)，不使用 eval/dangerouslySetInnerHTML。
- 不自动发起付费请求；格式修复最多一次；支持取消、超时、CORS 提示。默认不添加代理。
- 修改后执行 typecheck、lint、test、build；关键交互执行 Playwright，检查桌面/移动/深色。
- 不公开推送、不发布线上网站，除非项目所有者明确授权并提供可用账号。
- 新版本发布前确认许可证、真题转载权、考试大纲和服务商文档；模拟评分不是官方评分。
- 本项目不要求多代理工作；保持轻量模块化。
