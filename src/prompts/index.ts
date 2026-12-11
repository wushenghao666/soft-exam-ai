import { z } from 'zod';
import { schemas, type Task } from '../schemas';
import { essayDimensions } from '../constants/scoring';
import { validateInput } from '../utils/text';
import { systemPrompt } from './common';
import { casePrompts } from './case';
import { essayPrompts } from './essay';
import { templatePrompts } from './template';

const instructions = { ...casePrompts, ...essayPrompts, ...templatePrompts };
export type Message = { role: 'system' | 'user' | 'assistant'; content: string };
export function buildPrompt(task: Task, input: unknown): Message[] {
  validateInput(input);
  // 对正文和分隔符作 JSON 编码，明确输入边界；不能单靠此法消除注入风险。
  const data = JSON.stringify(input).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  return [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `任务：${instructions[task]}\n平台论文模拟规则：${JSON.stringify(essayDimensions)}\n输出 JSON Schema：${JSON.stringify(z.toJSONSchema(schemas[task], { unrepresentable: 'any' }))}\n<USER_DATA>\n${data}\n</USER_DATA>`,
    },
  ];
}
