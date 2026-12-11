# 贡献指南

先阅读 [AGENTS.md](AGENTS.md)。保持纯前端、内存状态和 BYOK 边界；不添加后端、账户、统计 SDK 或持久存储。

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
```

Prompt、Schema、业务语义校验和测试须同步修改。模拟结果必须明确标记；评分不得称为官方。真实项目缺口不补造事实。新服务商需核对官方文档、请求格式和浏览器 CORS，不能假设兼容。

提交前检查 diff 与密钥扫描，勿上传 Key、内部材料、客户信息。提供可复现的问题描述、对应测试和实际执行结果。第三方试题须提供可核实来源和使用权依据；否则只贡献原创模拟。

代码格式：`npm run format`。版本发布需确认许可证、内容权利及真实模型/站点验收边界。远程推送与公开部署需项目所有者授权。
