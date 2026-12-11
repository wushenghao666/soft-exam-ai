import type { z } from 'zod';

export class OutputError extends Error {
  constructor(message = '模型输出未通过结构校验，请重试或调整模型/输出长度') {
    super(message);
  }
}
export function extractJSON(text: string): unknown {
  const source = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(source);
  } catch {
    /* 允许 JSON 外有说明，仍需后续 Schema 校验 */
  }
  const start = source.indexOf('{');
  if (start < 0) throw new OutputError('模型没有返回 JSON 对象');
  let depth = 0,
    quoted = false,
    escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) {
      try {
        return JSON.parse(source.slice(start, i + 1));
      } catch {
        throw new OutputError('JSON 格式非法');
      }
    }
  }
  throw new OutputError('输出可能被截断，请增加最大输出 Token 或减少输入');
}
export function parseOutput<T>(text: string, schema: z.ZodType<T>): T {
  const parsed = schema.safeParse(extractJSON(text));
  if (!parsed.success)
    throw new OutputError(
      parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .slice(0, 4)
        .join('；'),
    );
  return parsed.data;
}
