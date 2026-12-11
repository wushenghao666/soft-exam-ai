# 贡献指南

先阅读 [AGENTS.md](AGENTS.md)。保持纯前端、内存状态、BYOK 和轻量静态部署边界。

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
```

Prompt、Schema、业务语义校验和测试须同步修改。模拟结果明确标记，评分使用“AI 模拟评分”。真实项目事实以已提供材料为依据，缺口标注待补充。新服务商需核对官方文档、请求格式和浏览器 CORS，验证兼容性。

提交前检查 diff 与密钥扫描，使用公开、脱敏或获授权的贡献材料。提供可复现的问题描述、对应测试和实际执行结果。第三方试题附上可核实来源和使用权依据，原创模拟标注材料类型。

代码格式：`npm run format`。版本发布需确认许可证、内容权利及真实模型/站点验收边界。远程推送与公开部署需项目所有者授权。
