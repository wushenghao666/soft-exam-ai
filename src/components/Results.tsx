import type { CaseEvaluation, EssayEvaluation, TemplateCheck, EssayDraft } from '../schemas';
import { BulletList, ExportTools, Markdown, Notice } from './ui';
import { caseEvaluationMarkdown, essayEvaluationMarkdown } from '../utils/format';

export function CaseResult({ value }: { value: CaseEvaluation }) {
  return (
    <>
      <Notice tone="warn">{value.notice}</Notice>
      <div className="score-summary">
        <div>
          <span>AI 模拟评分</span>
          <strong>
            {value.total}
            <small> / {value.maxTotal}</small>
          </strong>
        </div>
        <p>{value.summary}</p>
      </div>
      <ExportTools text={caseEvaluationMarkdown(value)} name="案例批改" />
      {value.items.map((q) => (
        <details className="result-detail" open key={q.id}>
          <summary>
            <span>
              问题 {q.id}{' '}
              <span className={`status ${q.status === '正确' ? 'good' : 'partial'}`}>{q.status}</span>
            </span>
            <strong>
              {q.score} / {q.maxScore}
            </strong>
          </summary>
          <div className="result-content">
            <div className="points-grid">
              <BulletList title="已覆盖得分点" items={q.covered} tone="good" />
              <BulletList title="未覆盖得分点" items={q.missing} tone="warning" />
            </div>
            <BulletList title="技术错误 / 不准确之处" items={q.errors} />
            <BulletList title="扣分原因" items={q.deductions} />
            <h4>技术解释</h4>
            <p>{q.explanation}</p>
            <BulletList title="修改建议" items={q.suggestions} />
            <details>
              <summary>查看参考答案</summary>
              <Markdown text={q.reference} />
            </details>
          </div>
        </details>
      ))}
      <BulletList title="针对性复习建议" items={value.studyAdvice} />
    </>
  );
}
export function EssayResult({ value }: { value: EssayEvaluation }) {
  return (
    <>
      <Notice tone="warn">{value.notice}</Notice>
      <div className="score-summary">
        <div>
          <span>AI 模拟评分</span>
          <strong>
            {value.total}
            <small> / {value.maxTotal}</small>
          </strong>
        </div>
        <p>{value.summary}</p>
      </div>
      <ExportTools text={essayEvaluationMarkdown(value)} name="论文评价" />
      <div className="dimension-list">
        {value.dimensions.map((d) => (
          <details className="dimension" key={d.id}>
            <summary>
              <span>{d.name}</span>
              <strong>
                {d.score}/{d.maxScore}
              </strong>
            </summary>
            <progress value={d.score} max={d.maxScore} />
            <p>{d.reason}</p>
            <BulletList title="原文依据" items={d.evidence} />
            <BulletList title="改进建议" items={d.suggestions} />
          </details>
        ))}
      </div>
      <h3>命题要求覆盖</h3>
      {value.coverage.map((c, i) => (
        <div className="coverage" key={i}>
          <span className="status partial">{c.status}</span>
          <strong>{c.requirement}</strong>
          <p>{c.reason}</p>
        </div>
      ))}
      <h3>重点段落批注</h3>
      {value.annotations.map((a, i) => (
        <div className="annotation" key={i}>
          <blockquote>{a.quote}</blockquote>
          <p>{a.issue}</p>
          <div className="revision">
            <strong>建议修改段落</strong>
            <Markdown text={a.revision} />
          </div>
        </div>
      ))}
      <BulletList title="主要失分风险" items={value.risks} />
      <BulletList title="项目内容矛盾" items={value.contradictions} />
      <BulletList title="建议论文结构" items={value.outline} />
      <BulletList title="备考建议" items={value.advice} />
    </>
  );
}
export function CheckResult({ value }: { value: TemplateCheck }) {
  return (
    <>
      <p>{value.summary}</p>
      <BulletList title="需要补充" items={value.missing} tone="warning" />
      <BulletList title="明确矛盾" items={value.contradictions} />
      <BulletList title="优化建议（不是已发生事实）" items={value.suggestions} />
      <ExportTools
        text={`# 检查结果\n${value.summary}\n\n## 缺失\n${value.missing.join('\n')}\n\n## 矛盾\n${value.contradictions.join('\n')}\n\n## 建议\n${value.suggestions.join('\n')}`}
        name="材料检查"
      />
    </>
  );
}
export function DraftResult({ value }: { value: EssayDraft }) {
  return (
    <>
      <details className="stage-results" open>
        <summary>材料分析与生成阶段</summary>
        <ol>
          {value.stages.map((stage, i) => (
            <li key={i}>
              <strong>{stage.title}</strong>
              <p>{stage.detail}</p>
            </li>
          ))}
        </ol>
      </details>
      <BulletList title="材料缺口" items={value.missing} tone="warning" />
      <ExportTools text={value.markdown} name="参考论文" />
      <Markdown text={value.markdown} />
      <BulletList title="项目事实一致性复核（AI 结论，需人工核对）" items={value.consistency} />
    </>
  );
}
