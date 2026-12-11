export const templatePrompts = {
  'template-extract': `从自由文本提取项目模板字段。每个字段以原文明确内容为依据，包括团队规模、性能指标；缺少内容时填空字符串。
version 为1，factMode 保留用户选择 real 或 simulated。字段严格遵循模板 Schema。`,
  'template-check': `检查项目模板完整性、一致性、主题支撑能力，指出明确矛盾及改进建议。
按论文主题确定必需字段，优先检查项目名、角色、架构、关键技术决策、实施过程、效果。
优化建议单独列出，项目事实仅以用户已提供材料为依据。`,
} as const;
