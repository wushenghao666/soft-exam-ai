import { z } from 'zod';

// 2026-12-11 核对官方文档。预设不等于承诺浏览器 CORS 可用。
export const providers = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    docs: 'https://api-docs.deepseek.com/',
    keyOptional: false,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: '',
    docs: 'https://platform.openai.com/docs/api-reference/chat',
    keyOptional: false,
  },
  {
    id: 'qwen',
    name: '通义千问 · 百炼',
    baseUrl: '',
    model: '',
    docs: 'https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope',
    keyOptional: false,
  },
  {
    id: 'ollama',
    name: 'Ollama · 本地',
    baseUrl: 'http://localhost:11434/v1',
    model: '',
    docs: 'https://docs.ollama.com/api/openai-compatibility',
    keyOptional: true,
  },
  { id: 'custom', name: '自定义兼容接口', baseUrl: '', model: '', docs: '', keyOptional: false },
] as const;
export type ProviderId = (typeof providers)[number]['id'];
export function normalizeEndpoint(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error('请输入有效的 API Base URL');
  }
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local))
    throw new Error('远程 API 必须使用 HTTPS；HTTP 仅允许 localhost 或 127.0.0.1');
  if (url.username || url.password || url.search || url.hash)
    throw new Error('请填写纯接口地址，将账号与密钥填写在对应配置项中');
  url.pathname = url.pathname.replace(/\/+$/, '');
  if (!url.pathname.endsWith('/chat/completions')) url.pathname += '/chat/completions';
  return url.toString();
}
export const aiConfigSchema = z
  .object({
    provider: z.enum(['deepseek', 'openai', 'qwen', 'ollama', 'custom']),
    baseUrl: z
      .string()
      .min(1)
      .max(2048)
      .refine((v) => {
        try {
          normalizeEndpoint(v);
          return true;
        } catch {
          return false;
        }
      }, 'API 地址不合法（远程须 HTTPS，无查询参数）'),
    apiKey: z
      .string()
      .max(4096)
      .refine((v) => !/[\r\n]/.test(v), '请将密钥填写为单行文本'),
    model: z.string().trim().min(1, '请填写 Model ID').max(200),
    temperature: z.number().min(0).max(2),
    parameterStyle: z.enum(['standard', 'reasoning']).default('standard'),
    maxTokens: z.number().int().min(256).max(32_768),
    timeoutSeconds: z.number().int().min(10).max(300),
    consent: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.provider !== 'ollama' && !v.apiKey.trim())
      ctx.addIssue({ code: 'custom', path: ['apiKey'], message: '请填写 API Key' });
    if (!v.consent)
      ctx.addIssue({ code: 'custom', path: ['consent'], message: '请先确认数据发送与密钥风险' });
  });
export type AIConfig = z.infer<typeof aiConfigSchema>;
export const defaultConfig: AIConfig = {
  provider: 'deepseek',
  baseUrl: providers[0].baseUrl,
  model: providers[0].model,
  apiKey: '',
  temperature: 0.4,
  parameterStyle: 'standard',
  maxTokens: 8192,
  timeoutSeconds: 120,
  consent: false,
};
