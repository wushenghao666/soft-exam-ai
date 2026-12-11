import { z } from 'zod';

const text = z.string().min(1).max(50_000);
const texts = z.array(text).max(80);
const score = z.number().finite().min(0).max(100);
export const statusSchema = z.enum(['正确', '部分正确', '错误', '未作答', '无法可靠判断']);
export const caseQuestionSchema = z.object({
  id: text,
  prompt: text,
  maxScore: score.gt(0),
  knowledge: texts,
  reference: text,
  rubric: texts,
  explanation: text,
});
export const caseSchema = z
  .object({
    title: text,
    background: text,
    requirements: texts,
    conditions: texts,
    questions: z.array(caseQuestionSchema).min(1).max(8),
  })
  .superRefine((value, ctx) => {
    if (new Set(value.questions.map((q) => q.id)).size !== value.questions.length)
      ctx.addIssue({ code: 'custom', message: '请为每道小题设置独立编号' });
    if (value.questions.reduce((n, q) => n + q.maxScore, 0) > 100)
      ctx.addIssue({ code: 'custom', message: '请将案例总分设置在 100 分以内' });
  });
export type Case = z.infer<typeof caseSchema>;
export const caseEvaluationSchema = z
  .object({
    notice: text,
    total: score,
    maxTotal: score.gt(0),
    summary: text,
    items: z
      .array(
        z.object({
          id: text,
          score,
          maxScore: score.gt(0),
          status: statusSchema,
          covered: texts,
          missing: texts,
          errors: texts,
          deductions: texts,
          explanation: text,
          suggestions: texts,
          reference: text,
        }),
      )
      .min(1)
      .max(8),
    studyAdvice: texts,
  })
  .superRefine((v, ctx) => {
    const sum = v.items.reduce((n, q) => n + q.score, 0);
    const max = v.items.reduce((n, q) => n + q.maxScore, 0);
    if (
      Math.abs(sum - v.total) > 0.01 ||
      Math.abs(max - v.maxTotal) > 0.01 ||
      v.total > v.maxTotal ||
      v.items.some((q) => q.score > q.maxScore || (q.status === '未作答' && q.score !== 0)) ||
      new Set(v.items.map((q) => q.id)).size !== v.items.length
    )
      ctx.addIssue({ code: 'custom', message: '分值、编号或总分不一致' });
  });
export type CaseEvaluation = z.infer<typeof caseEvaluationSchema>;
export const essayTopicSchema = z.object({
  title: text,
  background: text,
  requirements: texts.min(1),
  knowledge: texts,
  outline: texts,
  tips: texts,
});
export type EssayTopic = z.infer<typeof essayTopicSchema>;
export const essayEvaluationSchema = z
  .object({
    notice: text,
    total: score,
    maxTotal: score.gt(0),
    summary: text,
    dimensions: z
      .array(
        z.object({
          id: text,
          name: text,
          score,
          maxScore: score.gt(0),
          reason: text,
          evidence: texts,
          suggestions: texts,
        }),
      )
      .min(1)
      .max(20),
    coverage: z.array(z.object({ requirement: text, status: statusSchema, reason: text })).max(30),
    annotations: z.array(z.object({ quote: text, issue: text, revision: text })).max(30),
    risks: texts,
    contradictions: texts,
    outline: texts,
    advice: texts,
  })
  .superRefine((v, ctx) => {
    if (
      Math.abs(v.dimensions.reduce((n, d) => n + d.score, 0) - v.total) > 0.01 ||
      Math.abs(v.dimensions.reduce((n, d) => n + d.maxScore, 0) - v.maxTotal) > 0.01 ||
      v.dimensions.some((d) => d.score > d.maxScore) ||
      v.total > v.maxTotal ||
      new Set(v.dimensions.map((d) => d.id)).size !== v.dimensions.length
    )
      ctx.addIssue({ code: 'custom', message: '论文评分总分或维度不一致' });
  });
export type EssayEvaluation = z.infer<typeof essayEvaluationSchema>;
export const templateSections = [
  {
    title: '基本信息',
    fields: [
      ['name', '项目名称'],
      ['industry', '所属行业'],
      ['background', '建设背景'],
      ['goals', '建设目标'],
      ['period', '建设周期'],
      ['scale', '项目规模'],
      ['team', '团队组成'],
      ['role', '本人角色'],
      ['responsibilities', '主要职责'],
    ],
  },
  {
    title: '业务信息',
    fields: [
      ['scenarios', '业务场景'],
      ['modules', '核心业务模块'],
      ['functional', '功能需求'],
      ['nonfunctional', '非功能需求'],
      ['businessChallenges', '业务难点'],
    ],
  },
  {
    title: '技术信息',
    fields: [
      ['architecture', '整体系统架构'],
      ['technical', '技术架构'],
      ['application', '应用架构'],
      ['data', '数据架构'],
      ['deployment', '部署架构'],
      ['stack', '技术栈'],
      ['database', '数据库'],
      ['middleware', '中间件'],
      ['patterns', '架构模式'],
      ['decisions', '关键技术选型'],
    ],
  },
  {
    title: '实施信息',
    fields: [
      ['challenges', '技术挑战'],
      ['designProcess', '设计过程'],
      ['solutions', '问题与解决方案'],
      ['performance', '性能优化'],
      ['reliability', '可靠性保障'],
      ['security', '安全设计'],
      ['implementation', '实施过程'],
      ['testing', '测试验证'],
      ['outcomes', '实施效果'],
      ['lessons', '经验总结'],
    ],
  },
] as const;
export type TemplateField = (typeof templateSections)[number]['fields'][number][0];
const fieldShape = Object.fromEntries(
  templateSections.flatMap((s) => s.fields.map(([key]) => [key, z.string().max(10_000).default('')])),
) as Record<TemplateField, z.ZodDefault<z.ZodString>>;
export const templateSchema = z
  .object({
    version: z.literal(1),
    factMode: z.enum(['real', 'simulated']),
    ...fieldShape,
  })
  .strict();
export type ProjectTemplate = z.infer<typeof templateSchema>;
export const emptyTemplate = (): ProjectTemplate => templateSchema.parse({ version: 1, factMode: 'real' });
export const templateCheckSchema = z.object({
  summary: text,
  missing: texts,
  contradictions: texts,
  suggestions: texts,
});
export type TemplateCheck = z.infer<typeof templateCheckSchema>;
export const essayDraftSchema = z.object({
  stages: z
    .array(z.object({ title: text, detail: text }))
    .min(1)
    .max(7),
  missing: texts,
  outline: texts,
  markdown: text,
  consistency: texts,
});
export type EssayDraft = z.infer<typeof essayDraftSchema>;
export const schemas = {
  'case-generate': caseSchema,
  'case-reference': caseSchema,
  'case-evaluate': caseEvaluationSchema,
  'essay-topic': essayTopicSchema,
  'essay-evaluate': essayEvaluationSchema,
  'essay-outline': essayDraftSchema,
  'essay-reference': essayDraftSchema,
  'essay-section': essayDraftSchema,
  'essay-revise': essayDraftSchema,
  'essay-consistency': templateCheckSchema,
  'template-extract': templateSchema,
  'template-check': templateCheckSchema,
} as const;
export type Task = keyof typeof schemas;
export type TaskOutput<T extends Task> = z.infer<(typeof schemas)[T]>;
