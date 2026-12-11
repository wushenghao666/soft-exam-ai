import { useSession } from '../stores/Session';
import { suppliedCases, suppliedEssays } from '../fixtures/pastQuestions';
import { importBank } from '../schemas/bank';
import { download, readTextFile } from '../utils/text';
import { Button, Field, confirmReplace } from './ui';

export function PresetPicker({
  kind,
  selected,
  onSelect,
}: {
  kind: 'case' | 'essay';
  selected: string;
  onSelect: (id: string) => void;
}) {
  const s = useSession();
  const builtins = kind === 'case' ? suppliedCases : suppliedEssays;
  const entries = kind === 'case' ? s.caseBank : s.essayBank;
  return (
    <>
      <Field label={kind === 'case' ? '选择案例题' : '选择论文题'}>
        <select value={selected} onChange={(e) => onSelect(e.target.value)}>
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
        <label className="button secondary file-button">
          导入题库 JSON
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                const text = await readTextFile(file, ['json']);
                if (!confirmReplace(entries.length > 0, '导入将替换当前题库，是否继续？')) return;
                if (kind === 'case') s.setCaseBank(importBank(text, 'case'));
                else s.setEssayBank(importBank(text, 'essay'));
                onSelect(`builtin:${builtins[0].id}`);
                s.notify('题库已导入，请选择题目');
              } catch (error) {
                s.setError((error as Error).message);
              }
            }}
          />
        </label>
        <Button
          kind="ghost"
          onClick={() => {
            download(
              `${kind}-题库格式示例.json`,
              JSON.stringify({ version: 1, kind, entries: [builtins[0]] }, null, 2),
              'application/json',
            );
            s.notify('题库格式示例已导出');
          }}
        >
          下载题库格式示例
        </Button>
      </div>
    </>
  );
}
