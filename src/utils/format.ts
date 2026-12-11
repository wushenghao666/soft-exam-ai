import type { Case, CaseEvaluation, EssayEvaluation } from '../schemas';

export function caseMarkdown(value: Case, withReference = false): string {
  return (
    `# ${value.title}\n\n${value.background}\n\n## 系统需求\n${value.requirements.map((s) => `- ${s}`).join('\n')}\n\n## 已知条件\n${value.conditions.map((s) => `- ${s}`).join('\n')}\n\n` +
    value.questions
      .map(
        (q) =>
          `## 问题 ${q.id}（${q.maxScore}分）\n\n${q.prompt}\n\n知识点：${q.knowledge.join('、')}${withReference ? `\n\n### AI 参考答案\n${q.reference}\n\n### 模拟评分细则\n${q.rubric.join('\n')}\n\n### 解析\n${q.explanation}` : ''}`,
      )
      .join('\n\n')
  );
}
export function caseEvaluationMarkdown(value: CaseEvaluation): string {
  return (
    `# 案例评价\n\n${value.notice}\n\nAI 模拟得分：${value.total}/${value.maxTotal}\n\n${value.summary}\n\n` +
    value.items
      .map(
        (q) =>
          `## 问题 ${q.id}：${q.score}/${q.maxScore} · ${q.status}\n\n已覆盖：${q.covered.join('；')}\n\n未覆盖：${q.missing.join('；')}\n\n错误：${q.errors.join('；')}\n\n扣分：${q.deductions.join('；')}\n\n解释：${q.explanation}\n\n建议：${q.suggestions.join('；')}\n\n参考答案：${q.reference}`,
      )
      .join('\n\n') +
    `\n\n## 复习建议\n${value.studyAdvice.join('\n')}`
  );
}
export function essayEvaluationMarkdown(value: EssayEvaluation): string {
  return (
    `# 论文评价\n\n${value.notice}\n\nAI 模拟得分：${value.total}/${value.maxTotal}\n\n${value.summary}\n\n` +
    value.dimensions
      .map(
        (d) =>
          `## ${d.name}：${d.score}/${d.maxScore}\n${d.reason}\n\n证据：${d.evidence.join('；')}\n\n建议：${d.suggestions.join('；')}`,
      )
      .join('\n\n') +
    `\n\n## 命题覆盖\n${value.coverage.map((c) => `${c.requirement} · ${c.status}：${c.reason}`).join('\n\n')}` +
    `\n\n## 重点批注\n${value.annotations.map((a) => `原文：${a.quote}\n\n问题：${a.issue}\n\n建议段落：${a.revision}`).join('\n\n')}` +
    `\n\n风险：${value.risks.join('；')}\n\n矛盾：${value.contradictions.join('；')}\n\n提纲：${value.outline.join('；')}\n\n建议：${value.advice.join('；')}`
  );
}
