import { templateSchema, templateSections, type ProjectTemplate } from '../schemas';

export const MAX_INPUT = 60_000;
export function countWords(text: string): number {
  return (text.match(/[\u3400-\u9fff]|[a-zA-Z0-9]+/g) ?? []).length;
}
export function validateInput(value: unknown): void {
  const encoded = JSON.stringify(value);
  if (!encoded || encoded.length > MAX_INPUT) throw new Error('输入过大，请精简到 60,000 字符以内');
}
export function templateMarkdown(template: ProjectTemplate): string {
  return (
    `# ${template.name || '未命名项目'}\n\n材料类型：${template.factMode === 'real' ? '脱敏真实材料（用户声明）' : '虚构模拟项目'}\n\n` +
    templateSections
      .map(
        (s) =>
          `## ${s.title}\n\n${s.fields.map(([key, label]) => `### ${label}\n\n${template[key] || '待补充'}`).join('\n\n')}`,
      )
      .join('\n\n')
  );
}
export function importTemplate(text: string): ProjectTemplate {
  if (text.length > 400_000) throw new Error('模板文件超过大小限制');
  try {
    return templateSchema.parse(JSON.parse(text));
  } catch {
    throw new Error(
      '模板 JSON 格式不正确；需 version: 1、factMode: real/simulated，字段须为文本，不能包含未知字段',
    );
  }
}
export async function readTextFile(file: File, extensions = ['txt', 'md', 'json']): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !extensions.includes(ext)) throw new Error(`仅支持 ${extensions.join(' / ')} 文件`);
  if (file.size > 400_000) throw new Error('文件过大；上限 400 KB');
  const result = await file.text();
  if (result.includes('\0')) throw new Error('不支持二进制文件');
  return result;
}
export function download(name: string, content: string, mime = 'text/markdown;charset=utf-8'): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function redact(value: string, secret: string): string {
  return secret ? value.split(secret).join('[已隐藏密钥]') : value;
}
