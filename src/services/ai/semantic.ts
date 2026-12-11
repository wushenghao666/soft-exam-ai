import {
  schemas,
  type Task,
  type Case,
  type CaseEvaluation,
  type EssayEvaluation,
  type ProjectTemplate,
} from '../../schemas';
import { essayDimensions } from '../../constants/scoring';
import { OutputError } from './parser';

export function validateSemantic(task: Task, result: unknown, input: unknown): void {
  const data = input as {
    case?: Case;
    answers?: Record<string, string>;
    template?: ProjectTemplate;
    factMode?: string;
    abstract?: string;
    body?: string;
    original?: string;
    questionCount?: number;
    totalScore?: number;
  };
  if (task === 'case-generate') {
    const value = schemas[task].parse(result);
    if (
      (data.questionCount !== undefined && value.questions.length !== data.questionCount) ||
      (data.totalScore !== undefined &&
        Math.abs(value.questions.reduce((total, q) => total + q.maxScore, 0) - data.totalScore) > 0.01)
    )
      throw new OutputError('生成案例的小题数量或总分不符合命题设置');
  }
  if (task === 'case-evaluate' && data.case) {
    const v = schemas[task].parse(result) as CaseEvaluation;
    if (
      v.items.length !== data.case.questions.length ||
      v.items.some(
        (item) => !data.case!.questions.some((q) => q.id === item.id && q.maxScore === item.maxScore),
      ) ||
      v.items.some(
        (item) => !data.answers?.[item.id]?.trim() && (item.score !== 0 || item.status !== '未作答'),
      )
    )
      throw new OutputError('评分未遵守原题编号、满分或未作答规则');
  }
  if (task === 'case-reference' && data.case) {
    const v = schemas[task].parse(result);
    if (
      v.title !== data.case.title ||
      v.background !== data.case.background ||
      JSON.stringify(v.requirements) !== JSON.stringify(data.case.requirements) ||
      JSON.stringify(v.conditions) !== JSON.stringify(data.case.conditions) ||
      v.questions.length !== data.case.questions.length ||
      v.questions.some(
        (q, i) =>
          q.id !== data.case!.questions[i].id ||
          q.prompt !== data.case!.questions[i].prompt ||
          q.maxScore !== data.case!.questions[i].maxScore,
      )
    )
      throw new OutputError('生成参考答案时模型修改了原始题目，请重试');
  }
  if (task === 'essay-evaluate') {
    const v = schemas[task].parse(result) as EssayEvaluation;
    if (
      v.dimensions.length !== essayDimensions.length ||
      v.dimensions.some(
        (d) => !essayDimensions.some((rule) => rule.id === d.id && rule.maxScore === d.maxScore),
      ) ||
      v.annotations.some((a) => !`${data.abstract || ''}\n${data.body || ''}`.includes(a.quote))
    )
      throw new OutputError('论文评分维度或原文引用不符合要求');
  }
  if (task === 'template-extract') {
    const v = result as ProjectTemplate;
    if (v.factMode !== data.factMode) throw new OutputError('模型修改了材料真实性标记');
  }
}
