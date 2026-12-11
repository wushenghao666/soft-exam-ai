import { caseSchema, essayTopicSchema, type Case, type EssayTopic, type ProjectTemplate } from '../schemas';

type Part = { heading: string; body: string };
// 仅匹配行首题号，保留题干内部的数字、表格和技术描述。
const numbered =
  /^[ \t]*(?:#{1,6}\s*)?(?:【\s*问题\s*[一二三四五六七八九十\d]+\s*】|问题\s*[一二三四五六七八九十\d]+[：:.、]?|[（(][一二三四五六七八九十\d]+[）)]|\d+[.．、](?=\s|[^\d]|$))[ \t]*/gm;

function prepare(text: string) {
  const original = text.replace(/\r\n?/g, '\n').trim();
  if (!original) throw new Error('请粘贴完整题面');
  if (original.length > 50_000) throw new Error('题面请控制在 50000 字符以内');
  return original;
}

function split(text: string): { prefix: string; parts: Part[] } {
  const matches = [...text.matchAll(numbered)];
  if (
    matches.some(
      (match, i) => !text.slice(match.index + match[0].length, matches[i + 1]?.index ?? text.length).trim(),
    )
  )
    throw new Error('请补充每个题号后的题干内容');
  return {
    prefix: matches.length ? text.slice(0, matches[0].index).trim() : text,
    parts: matches.map((match, i) => ({
      heading: match[0],
      body: text.slice(match.index + match[0].length, matches[i + 1]?.index ?? text.length).trim(),
    })),
  };
}

function takeTitle(prefix: string, fallback: string) {
  const lines = prefix.split('\n');
  const first = lines[0].replace(/^#{1,6}\s*/, '').trim();
  const hasTitle =
    first.length > 0 &&
    first.length <= 60 &&
    (lines[0].startsWith('#') || (lines.length > 1 && !/[。；;]$/.test(first)));
  return hasTitle
    ? { title: first, background: lines.slice(1).join('\n').trim() }
    : { title: fallback, background: prefix };
}

export function parseCaseText(text: string, defaultScore = 10): Case {
  const original = prepare(text);
  const { prefix, parts } = split(original);
  const header = takeTitle(prefix, '自主输入案例');
  const questions = parts.length ? parts : [{ heading: '', body: original }];
  const value = {
    ...header,
    background: parts.length ? header.background || '请根据下方题面作答。' : '请根据下方完整题面作答。',
    requirements: [],
    conditions: [],
    questions: questions.map((part, i) => {
      const prompt = (part.heading + part.body).trim();
      const points = prompt.slice(0, 60).match(/[（(]\s*(\d+(?:\.\d+)?)\s*分\s*[）)]/);
      return {
        id: String(i + 1),
        prompt,
        maxScore: points ? Number(points[1]) : defaultScore,
        knowledge: [],
        reference: '待生成',
        rubric: [],
        explanation: '待生成',
      };
    }),
  };
  const result = caseSchema.safeParse(value);
  if (!result.success) throw new Error('请核对题面：支持 1～8 道小题，每题分值大于 0，合计在 100 分以内。');
  return result.data;
}

export function parseEssayText(text: string): EssayTopic {
  const original = prepare(text);
  const { prefix, parts } = split(original);
  const header = takeTitle(prefix, '自主输入论文题');
  const value = {
    ...header,
    background: parts.length
      ? header.background || '请围绕下方命题要求进行论述。'
      : '请围绕下方完整题面进行论述。',
    requirements: parts.length ? parts.map((part) => (part.heading + part.body).trim()) : [original],
    knowledge: [],
    outline: [],
    tips: [],
  };
  const result = essayTopicSchema.safeParse(value);
  if (!result.success) throw new Error('请核对论文题目与完整论述要求');
  return result.data;
}

export const templateRequiredFields = [
  ['name', '项目名称'],
  ['background', '建设背景'],
  ['role', '本人角色'],
  ['architecture', '整体系统架构'],
] as const;

export function missingTemplateFields(template: ProjectTemplate) {
  return templateRequiredFields.filter(([key]) => !template[key].trim()).map(([, label]) => label);
}
