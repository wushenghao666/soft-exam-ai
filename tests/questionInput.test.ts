import { describe, expect, it } from 'vitest';
import { emptyTemplate } from '../src/schemas';
import { parseCaseText, parseEssayText, missingTemplateFields } from '../src/utils/questionInput';

describe('整段题面本地整理', () => {
  it('案例编号分题、题面分值和 Markdown 表格保留', () => {
    const value = parseCaseText(
      '# 空气质量监测\n\n某部门建设监测系统。\n\n（1）判断质量属性。\n\n| 属性 | 描述 |\n| --- | --- |\n| 性能 | g |\n\n【问题2】（12分）补充场景要素。',
    );
    expect(value.title).toBe('空气质量监测');
    expect(value.background).toBe('某部门建设监测系统。');
    expect(value.questions).toHaveLength(2);
    expect(value.questions[0].prompt).toContain('| 性能 | g |');
    expect(value.questions[1].maxScore).toBe(12);
  });
  it('支持问题编号、中文编号及自定义默认分值', () => {
    expect(
      parseCaseText('背景。\n问题一：分析设计。\n问题二：评价性能。', 15).questions.map((q) => q.maxScore),
    ).toEqual([15, 15]);
  });
  it('连续文本整体保留，数字不被当作题号', () => {
    const text = '某系统 95%的请求响应时间为2.5秒，请分析优化措施。';
    expect(parseCaseText(text).questions[0].prompt).toBe(text);
    expect(parseEssayText(text).requirements).toEqual([text]);
  });
  it('论文标题、背景与逐条要求保留', () => {
    const value = parseEssayText(
      '论检索增强生成技术及其应用\r\n\r\nRAG结合检索与生成。\r\n\r\n1. 概述项目。\r\n2. 说明知识库构建。\r\n3. 评价应用效果。',
    );
    expect(value.title).toBe('论检索增强生成技术及其应用');
    expect(value.background).toBe('RAG结合检索与生成。');
    expect(value.requirements).toEqual(['1. 概述项目。', '2. 说明知识库构建。', '3. 评价应用效果。']);
  });
  it('空白、超长、超量或超总分给予反馈', () => {
    expect(() => parseCaseText('  ')).toThrow('完整题面');
    expect(() => parseEssayText('x'.repeat(50001))).toThrow('50000');
    expect(() =>
      parseCaseText(Array.from({ length: 9 }, (_, i) => `（${i + 1}）分析问题。`).join('\n')),
    ).toThrow('1～8');
    expect(() => parseCaseText('（1）问题。\n（2）问题。', 60)).toThrow('100');
    expect(() => parseCaseText('（1）问题。', 0)).toThrow('大于 0');
    expect(() => parseCaseText('（1）\n（2）分析。')).toThrow('题干');
    expect(() => parseEssayText('标题\n1. ')).toThrow('题干');
  });
  it('模板最低写作材料检查', () => {
    const value = emptyTemplate();
    expect(missingTemplateFields(value)).toEqual(['项目名称', '建设背景', '本人角色', '整体系统架构']);
    expect(
      missingTemplateFields({
        ...value,
        name: '项目',
        background: '背景',
        role: '架构师',
        architecture: '分层',
      }),
    ).toEqual([]);
  });
});
