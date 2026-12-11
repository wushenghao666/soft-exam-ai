import { useState } from 'react';
import { useSession } from '../stores/Session';
import { suppliedCases, suppliedEssays } from '../fixtures/pastQuestions';
import { importBank } from '../schemas/bank';
import type { Case, EssayTopic } from '../schemas';
import { download, readTextFile } from '../utils/text';
import { Button, Field, Panel, confirmReplace } from './ui';

type Props =
  | { kind: 'case'; onSelect: (value: Case, source: string) => void }
  | { kind: 'essay'; onSelect: (value: EssayTopic, source: string) => void };
export function QuestionLibrary(props: Props) {
  const s = useSession();
  const [selected, setSelected] = useState(
    `builtin:${props.kind === 'case' ? suppliedCases[0].id : suppliedEssays[0].id}`,
  );
  const builtins = props.kind === 'case' ? suppliedCases : suppliedEssays;
  const entries = props.kind === 'case' ? s.caseBank : s.essayBank;
  const select = () => {
    if (!confirmReplace(props.kind === 'case' ? !!s.caseData : !!s.topic)) return;
    if (selected.startsWith('builtin:')) {
      const id = selected.slice(8);
      if (props.kind === 'case') {
        const item = suppliedCases.find((e) => e.id === id);
        if (item) props.onSelect(structuredClone(item.question), item.source);
      } else {
        const item = suppliedEssays.find((e) => e.id === id);
        if (item) props.onSelect(structuredClone(item.question), item.source);
      }
    } else if (props.kind === 'case') {
      const item = s.caseBank.find((e) => e.id === selected);
      if (item) props.onSelect(structuredClone(item.question), `用户导入 · ${item.source}`);
    } else {
      const item = s.essayBank.find((e) => e.id === selected);
      if (item) props.onSelect(structuredClone(item.question), `用户导入 · ${item.source}`);
    }
  };
  const example = {
    version: 1,
    kind: props.kind,
    entries: [
      {
        ...builtins[0],
      },
    ],
  };
  return (
    <Panel title="真题选题">
      <Field label={props.kind === 'case' ? '选择案例题' : '选择论文题'}>
        <select disabled={s.busy} value={selected} onChange={(e) => setSelected(e.target.value)}>
          {builtins.map((e) => (
            <option key={e.id} value={`builtin:${e.id}`}>
              {e.label}
            </option>
          ))}
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.year ? `${e.year} · ` : ''}
              {e.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="action-row">
        <Button kind="secondary" disabled={s.busy} onClick={select}>
          填入所选题目
        </Button>
        <label className="button secondary file-button">
          导入授权题库 JSON
          <input
            type="file"
            disabled={s.busy}
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                const text = await readTextFile(f, ['json']);
                if (!confirmReplace(entries.length > 0, '导入将替换当前内存题库，是否继续？')) return;
                if (props.kind === 'case') s.setCaseBank(importBank(text, 'case'));
                else s.setEssayBank(importBank(text, 'essay'));
                setSelected(`builtin:${builtins[0].id}`);
              } catch (err) {
                s.setError((err as Error).message);
              }
            }}
          />
        </label>
        <Button
          kind="ghost"
          onClick={() =>
            download(`${props.kind}-题库格式示例.json`, JSON.stringify(example, null, 2), 'application/json')
          }
        >
          下载题库格式示例
        </Button>
      </div>
    </Panel>
  );
}
