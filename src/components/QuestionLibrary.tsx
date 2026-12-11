import { useState } from 'react';
import { useSession } from '../stores/Session';
import { demoCase, demoTopic } from '../fixtures/demo';
import { importBank } from '../schemas/bank';
import type { Case, EssayTopic } from '../schemas';
import { download, readTextFile } from '../utils/text';
import { Button, Field, Notice, Panel, confirmReplace } from './ui';

type Props =
  | { kind: 'case'; onSelect: (value: Case, source: string) => void }
  | { kind: 'essay'; onSelect: (value: EssayTopic, source: string) => void };
export function QuestionLibrary(props: Props) {
  const s = useSession();
  const [selected, setSelected] = useState('');
  const entries = props.kind === 'case' ? s.caseBank : s.essayBank;
  const select = () => {
    if (!confirmReplace(props.kind === 'case' ? !!s.caseData : !!s.topic)) return;
    if (!selected) {
      if (props.kind === 'case') props.onSelect(structuredClone(demoCase), '内置原创模拟');
      else props.onSelect(structuredClone(demoTopic), '内置原创模拟');
    } else if (props.kind === 'case') {
      const item = s.caseBank.find((e) => e.id === selected);
      if (item) props.onSelect(structuredClone(item.question), `用户导入 · ${item.source}（未独立核实）`);
    } else {
      const item = s.essayBank.find((e) => e.id === selected);
      if (item) props.onSelect(structuredClone(item.question), `用户导入 · ${item.source}（未独立核实）`);
    }
  };
  const example = {
    version: 1,
    kind: props.kind,
    entries: [
      {
        id: 'original-demo',
        label: '原创模拟示例（非历年真题）',
        source: '项目原创演示；替换为你有权使用的来源与完整题目',
        question: props.kind === 'case' ? demoCase : demoTopic,
      },
    ],
  };
  return (
    <Panel title="题库选题 / 已授权真题">
      <Field label={props.kind === 'case' ? '选择案例题' : '选择论文题'}>
        <select disabled={s.busy} value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">内置原创模拟：{props.kind === 'case' ? demoCase.title : demoTopic.title}</option>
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
                setSelected('');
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
      <Notice>
        内置为原创模拟，不冒充真题。历年题须由你提供有权使用的完整材料并声明来源；来源及年份未经平台核实。导入仅本地解析，刷新即清空，不自动发送
        AI。
      </Notice>
    </Panel>
  );
}
