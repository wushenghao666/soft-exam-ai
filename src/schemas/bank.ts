import { z } from 'zod';
import { caseSchema, essayTopicSchema } from './index';

const entry = {
  id: z.string().min(1).max(100),
  label: z.string().min(1).max(300),
  source: z.string().min(1).max(1000),
  year: z.number().int().min(2000).max(2100).optional(),
};
export const caseBankSchema = z
  .object({
    version: z.literal(1),
    kind: z.literal('case'),
    entries: z
      .array(z.object({ ...entry, question: caseSchema }).strict())
      .min(1)
      .max(50),
  })
  .strict();
export const essayBankSchema = z
  .object({
    version: z.literal(1),
    kind: z.literal('essay'),
    entries: z
      .array(z.object({ ...entry, question: essayTopicSchema }).strict())
      .min(1)
      .max(50),
  })
  .strict();
export type CaseEntry = z.infer<typeof caseBankSchema>['entries'][number];
export type EssayEntry = z.infer<typeof essayBankSchema>['entries'][number];
export function importBank(text: string, kind: 'case'): CaseEntry[];
export function importBank(text: string, kind: 'essay'): EssayEntry[];
export function importBank(text: string, kind: 'case' | 'essay'): CaseEntry[] | EssayEntry[] {
  if (text.length > 400_000) throw new Error('题库文件超过 400 KB 限制');
  try {
    const value =
      kind === 'case' ? caseBankSchema.parse(JSON.parse(text)) : essayBankSchema.parse(JSON.parse(text));
    if (new Set(value.entries.map((e) => e.id)).size !== value.entries.length) throw new Error('duplicate');
    return value.entries;
  } catch {
    throw new Error('题库 JSON 格式错误：检查 version、kind、唯一 id、来源声明和完整题目；最多 50 题');
  }
}
