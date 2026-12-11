import type { ReactNode } from 'react';
import { Field, confirmReplace } from './ui';
import { useSession } from '../stores/Session';
import { readTextFile } from '../utils/text';

export type InputMethod = 'structured' | 'text';
export function ManualInput({
  kind,
  method,
  onMethod,
  text,
  onText,
  onImportStructured,
  score,
  onScore,
  children,
}: {
  kind: 'case' | 'essay';
  method: InputMethod;
  onMethod: (method: InputMethod) => void;
  text: string;
  onText: (text: string) => void;
  onImportStructured: (text: string) => boolean;
  score?: number;
  onScore?: (score: number) => void;
  children: ReactNode;
}) {
  const s = useSession();
  return (
    <>
      <fieldset className="input-method" aria-label="自主输入方式">
        {(
          [
            ['structured', '结构化输入'],
            ['text', '整段文本'],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className={method === value ? 'selected' : ''}>
            <input
              type="radio"
              name={`manual-${kind}`}
              checked={method === value}
              onChange={() => {
                onMethod(value);
                s.setError('');
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="button secondary file-button">
        导入题面 TXT / Markdown
        <input
          type="file"
          accept=".txt,.md"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              const value = await readTextFile(file, ['txt', 'md']);
              if (method === 'text') {
                if (!confirmReplace(!!text.trim(), '导入将替换当前完整题面，是否继续？')) return;
                onText(value);
              } else if (!onImportStructured(value)) return;
              s.notify(method === 'text' ? '完整题面已导入' : '题面已导入背景字段');
            } catch (error) {
              s.setError((error as Error).message);
            }
          }}
        />
      </label>
      {method === 'text' ? (
        <>
          <Field
            label="完整题面"
            hint="粘贴标题、背景与问题全文。行首题号支持（1）、1.、问题1、【问题1】；Markdown 表格将保留。"
          >
            <textarea
              rows={16}
              maxLength={50000}
              value={text}
              onChange={(e) => onText(e.target.value)}
              placeholder={
                kind === 'case'
                  ? '案例背景…\n\n（1）分析系统质量属性。\n（2）说明架构设计方案。'
                  : '论软件架构设计\n\n命题背景…\n\n1. 介绍项目与个人职责。\n2. 阐述技术实施过程。'
              }
            />
          </Field>
          {kind === 'case' && (
            <Field
              label="每小题默认分值"
              hint="优先采用题号后括号内的分值，例如【问题1】（12分）；其余使用此默认值。"
            >
              <input
                type="number"
                min={1}
                max={100}
                value={score}
                onChange={(e) => onScore?.(Number(e.target.value))}
              />
            </Field>
          )}
          <p className="muted">确认后按行首题号整理问题；连续文本作为一个完整问题保留。</p>
        </>
      ) : (
        children
      )}
    </>
  );
}
