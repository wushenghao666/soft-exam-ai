import { schemas, type Task, type TaskOutput } from '../../schemas';
import { buildPrompt } from '../../prompts';
import { demoOutput } from '../../fixtures/demo';
import { type AIConfig } from './config';
import { streamChat, type Usage, AIError } from './client';
import { OutputError, parseOutput } from './parser';
import { validateSemantic } from './semantic';

export async function runTask<T extends Task>(
  task: T,
  input: unknown,
  config: AIConfig,
  demo: boolean,
  signal: AbortSignal,
  onProgress: (text: string, stage: string) => void,
): Promise<{ data: TaskOutput<T>; usage?: Usage; repaired: boolean }> {
  const messages = buildPrompt(task, input);
  if (demo) {
    const data = demoOutput(task, input);
    const raw = JSON.stringify(data, null, 2);
    for (let i = 1; i <= 6; i++) {
      await new Promise<void>((resolve, reject) => {
        if (signal.aborted) {
          reject(new AIError('cancelled', '已取消演示'));
          return;
        }
        const abort = () => {
          clearTimeout(timer);
          reject(new AIError('cancelled', '已取消演示'));
        };
        const timer = setTimeout(() => {
          signal.removeEventListener('abort', abort);
          resolve();
        }, 90);
        signal.addEventListener('abort', abort, { once: true });
      });
      onProgress(raw.slice(0, Math.ceil((raw.length * i) / 6)), '本地演示 · 加载预置示例');
    }
    return { data, repaired: false };
  }
  const first = await streamChat(config, messages, signal, (text) => onProgress(text, '在线模型生成中'));
  const parse = (text: string) => {
    const data = parseOutput<unknown>(text, schemas[task]) as TaskOutput<T>;
    validateSemantic(task, data, input);
    return data;
  };
  try {
    return { data: parse(first.text), usage: first.usage, repaired: false };
  } catch (error) {
    if (!(error instanceof OutputError) || signal.aborted) throw error;
    onProgress('', '正在修复输出格式');
    const repair = await streamChat(
      config,
      [
        ...messages,
        { role: 'assistant', content: first.text.slice(0, 80_000) },
        {
          role: 'user',
          content:
            '请修正上次输出的结构与业务范围，按原始 JSON Schema 和数据重新输出一个完整 JSON 对象；保留原题分值、题号和项目事实，引用必须来自原文。',
        },
      ],
      signal,
      (text) => onProgress(text, '仅一次格式修复'),
    );
    const usage =
      first.usage || repair.usage
        ? {
            prompt_tokens: (first.usage?.prompt_tokens || 0) + (repair.usage?.prompt_tokens || 0),
            completion_tokens: (first.usage?.completion_tokens || 0) + (repair.usage?.completion_tokens || 0),
            total_tokens: (first.usage?.total_tokens || 0) + (repair.usage?.total_tokens || 0),
          }
        : undefined;
    return { data: parse(repair.text), usage, repaired: true };
  }
}
