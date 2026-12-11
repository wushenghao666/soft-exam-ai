export const templatePrompts = {
  'template-extract': `从自由文本提取项目模板字段。字段未明确出现时填空字符串；不推断团队规模、性能指标等。
version 为1，factMode 保留用户选择 real 或 simulated。不要增加未定义字段。`,
  'template-check': `检查项目模板完整性、一致性、主题支撑能力，指出明确矛盾及改进建议。
空字段不代表所有信息都必需，优先列出项目名、角色、架构、关键技术决策、实施过程、效果缺失。
优化建议是建议而非已发生事实，不将补充建议自动当作模板事实。`,
} as const;
