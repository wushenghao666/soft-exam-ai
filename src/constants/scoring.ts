// 平台自行设计的 75 分模拟评价规则，非官方评分标准。
export const essayDimensions = [
  { id: 'relevance', name: '切题性与命题覆盖', maxScore: 15 },
  { id: 'project', name: '项目背景与个人贡献', maxScore: 10 },
  { id: 'technology', name: '理论准确性与架构合理性', maxScore: 15 },
  { id: 'practice', name: '技术选型、实施与验证', maxScore: 15 },
  { id: 'consistency', name: '项目事实与前后文一致性', maxScore: 10 },
  { id: 'expression', name: '结构、语言、字数与格式', maxScore: 10 },
] as const;
export const ESSAY_MAX_SCORE = essayDimensions.reduce((n, d) => n + d.maxScore, 0);
