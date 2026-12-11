import { describe, expect, it } from 'vitest';
import { caseSchema, essayTopicSchema } from '../src/schemas';
import { suppliedCase, suppliedCases, suppliedEssays } from '../src/fixtures/pastQuestions';

describe('用户提供的真题', () => {
  it('案例保留13项需求、两道小题与12处填空', () => {
    expect(caseSchema.safeParse(suppliedCase).success).toBe(true);
    expect(suppliedCases).toHaveLength(1);
    expect(suppliedCase.requirements).toHaveLength(13);
    expect(suppliedCase.questions).toHaveLength(2);
    expect(
      suppliedCase.questions
        .map((q) => q.prompt)
        .join('')
        .match(/________/g),
    ).toHaveLength(12);
    expect(suppliedCase.requirements[6]).toContain('95%的查询请求响应时间不超过2秒');
    expect(suppliedCases[0].source).toContain('练习分值');
    expect(suppliedCases[0].year).toBeUndefined();
  });
  it('质量属性与场景解析保留合理的同义答案', () => {
    expect(suppliedCase.questions[0].reference).toBe(
      '（1）d、e；（2）f、g；（3）h、i；（4）j、k；（5）l；（6）m。',
    );
    expect(suppliedCase.questions[1].reference).toContain('刺激源（或刺激来源）');
    expect(suppliedCase.questions[1].reference).toContain('或其数据查询服务');
    for (const q of suppliedCase.questions) expect(q.rubric).toHaveLength(6);
  });
  it.each(suppliedEssays)('$label 保留完整背景与三项要求', (entry) => {
    expect(essayTopicSchema.safeParse(entry.question).success).toBe(true);
    expect(entry.question.requirements).toHaveLength(3);
    expect(entry.question.background).toContain('依次从以下三个方面进行论述');
    expect(entry.source).toBe('用户提供真题');
    expect(entry.year).toBeUndefined();
  });
});
