import { aiConfigSchema, normalizeEndpoint, type AIConfig } from './config';
import type { Message } from '../../prompts';
import { OutputError } from './parser';
import { redact } from '../../utils/text';

export type Usage = { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
export class AIError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function httpError(status: number): AIError {
  const messages: Record<number, string> = {
    400: '请求参数不兼容或 Model ID 无效；请核对服务商文档与 Token 设置',
    401: 'API Key 无效或已过期，请重新配置',
    402: '服务商账户余额不足',
    403: '无模型权限或服务商拒绝浏览器调用',
    404: '接口路径或模型不存在，请核对 Base URL 与 Model ID',
    429: '服务商限流或额度不足，请稍后再试',
  };
  return new AIError(String(status), messages[status] || `服务商请求失败（HTTP ${status}）；请稍后再试`);
}
export function requestBody(config: AIConfig, messages: Message[]) {
  return {
    model: config.model,
    messages,
    stream: true,
    ...(config.parameterStyle === 'reasoning'
      ? { max_completion_tokens: config.maxTokens }
      : { temperature: config.temperature, max_tokens: config.maxTokens }),
  };
}
export async function streamChat(
  rawConfig: AIConfig,
  messages: Message[],
  signal: AbortSignal,
  onChunk: (content: string) => void,
): Promise<{ text: string; usage?: Usage }> {
  const config = aiConfigSchema.parse(rawConfig);
  const controller = new AbortController();
  let timedOut = false;
  const stop = () => controller.abort();
  signal.addEventListener('abort', stop, { once: true });
  if (signal.aborted) controller.abort();
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, config.timeoutSeconds * 1000);
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  try {
    const response = await fetch(normalizeEndpoint(config.baseUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey.trim() ? { Authorization: `Bearer ${config.apiKey.trim()}` } : {}),
      },
      body: JSON.stringify(requestBody(config, messages)),
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw httpError(response.status);
    const contentType = response.headers.get('content-type') || '';
    let text = '',
      usage: Usage | undefined;
    if (!contentType.includes('text/event-stream')) {
      // 兼容忽略 stream 参数的兼容接口；同样限制响应大小。
      reader = response.body?.getReader();
      if (!reader) throw new OutputError('接口返回空响应');
      const decoder = new TextDecoder();
      let raw = '';
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        raw += decoder.decode(part.value, { stream: true });
        if (raw.length > 2_000_000) throw new OutputError('响应过大，已停止接收');
      }
      raw += decoder.decode();
      let json: { choices?: { message?: { content?: string }; finish_reason?: string }[]; usage?: Usage };
      try {
        json = JSON.parse(raw);
      } catch {
        throw new OutputError('接口未返回有效 JSON 或 SSE');
      }
      if (json.choices?.[0]?.finish_reason === 'length')
        throw new OutputError('输出被截断，请增加最大输出 Token');
      text = json.choices?.[0]?.message?.content || '';
      usage = json.usage;
      onChunk(redact(text, config.apiKey));
      return { text: redact(text, config.apiKey), usage };
    }
    reader = response.body?.getReader();
    if (!reader) throw new OutputError('接口没有响应流');
    const decoder = new TextDecoder();
    let buffer = '',
      received = 0,
      done = false;
    const event = (block: string) => {
      const data = block
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart())
        .join('\n');
      if (!data) return;
      if (data.trim() === '[DONE]') {
        done = true;
        return;
      }
      let value: {
        error?: unknown;
        choices?: { delta?: { content?: string }; finish_reason?: string }[];
        usage?: Usage;
      };
      try {
        value = JSON.parse(data);
      } catch {
        throw new OutputError('服务商 SSE 数据格式不正确');
      }
      if (value.error) throw new AIError('stream', '服务商在生成过程中返回错误；请核对额度与模型');
      if (value.choices?.[0]?.finish_reason === 'length')
        throw new OutputError('输出被截断，请增加最大输出 Token 或减少输入');
      const chunk = value.choices?.[0]?.delta?.content;
      if (typeof chunk === 'string') {
        text += chunk;
        // 输出累计脱敏，以防密钥跨分片出现；回调返回累计文本。
        onChunk(redact(text, config.apiKey));
      }
      if (value.usage) usage = value.usage;
    };
    while (!done) {
      const part = await reader.read();
      buffer += part.done ? decoder.decode() : decoder.decode(part.value, { stream: true });
      received += part.value?.byteLength || 0;
      if (received > 2_000_000) throw new OutputError('响应过大，已停止接收');
      let match: RegExpMatchArray | null;
      while ((match = buffer.match(/\r?\n\r?\n/))) {
        const end = match.index!;
        event(buffer.slice(0, end));
        buffer = buffer.slice(end + match[0].length);
        if (done) break;
      }
      if (part.done) {
        if (buffer.trim()) event(buffer);
        break;
      }
    }
    if (!text.trim()) throw new OutputError('模型未返回正文；请使用支持文本输出的兼容模型');
    return { text: redact(text, config.apiKey), usage };
  } catch (error) {
    if (controller.signal.aborted)
      throw new AIError(
        timedOut ? 'timeout' : 'cancelled',
        timedOut ? '请求超时；请调整超时或输出长度' : '已取消生成',
      );
    if (error instanceof AIError || error instanceof OutputError) throw error;
    throw new AIError(
      'network',
      '网络请求失败：可能是网络断开、CORS/CSP 限制、本地网络权限或重定向被拒绝。请检查服务商是否允许浏览器跨域；平台不会使用公共代理绕过限制。',
    );
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
    try {
      await reader?.cancel();
    } catch {
      /* 已关闭 */
    }
    reader?.releaseLock();
  }
}
