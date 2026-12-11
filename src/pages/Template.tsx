import { useState } from 'react';
import { Upload, Download, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSession } from '../stores/Session';
import { templateSections, type TemplateCheck } from '../schemas';
import { demoTemplate } from '../fixtures/demo';
import { download, importTemplate, templateMarkdown, readTextFile } from '../utils/text';
import { Panel, Field, Notice, Button, GenerateButton, Empty, confirmReplace } from '../components/ui';
import { CheckResult } from '../components/Results';
import { emptyTemplate } from '../schemas';

export function TemplatePage() {
  const s = useSession();
  const [step, setStep] = useState(0);
  const [freeText, setFreeText] = useState('');
  const [method, setMethod] = useState('form');
  const fields = templateSections.flatMap((v) => [...v.fields]);
  const filled = fields.filter(([key]) => s.template[key].trim()).length;
  const invalidate = () => {
    s.setTemplateCheck(undefined);
    s.setDraft(undefined);
    s.setEssayEvaluation(undefined);
  };
  const localCheck = () => {
    const required = [
      'name',
      'background',
      'role',
      'responsibilities',
      'architecture',
      'decisions',
      'implementation',
      'testing',
      'outcomes',
    ];
    const missing = fields
      .filter(([key]) => required.includes(key) && !s.template[key].trim())
      .map(([, label]) => `${label}：待补充`);
    const result: TemplateCheck = {
      summary: `本地字段完整性检查：已填写 ${filled}/${fields.length} 个字段。`,
      missing,
      contradictions: [],
      suggestions: ['确认项目材料已经授权并脱敏', '区分项目事实与优化建议', '补充已有测试指标及度量依据'],
    };
    s.setTemplateCheck(result);
    s.notify(`本地完整性检查完成 · 已填写 ${filled}/${fields.length} 个字段`);
  };
  return (
    <>
      <div className="section-title">
        <div>
          <h2>项目模板</h2>
          <p>整理项目背景、个人职责、技术架构和实施经验，用于不同主题的论文写作。</p>
        </div>
        <Button
          kind="secondary"
          disabled={s.busy}
          onClick={() => {
            if (confirmReplace(filled > 0)) {
              s.setTemplate(structuredClone(demoTemplate));
              invalidate();
              s.notify('示例项目模板已填入');
            }
          }}
        >
          填入虚构示例
        </Button>
      </div>
      <Notice tone="warn">使用已授权、脱敏的项目材料，整理完成后可导出模板用于后续写作。</Notice>
      <div className="template-toolbar">
        <div className="tabs" role="tablist">
          {[
            ['form', '结构化填写'],
            ['text', '自由文本提取'],
          ].map(([key, label]) => (
            <button
              type="button"
              role="tab"
              aria-selected={method === key}
              key={key}
              onClick={() => setMethod(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="action-row">
          <label className="button secondary file-button">
            <Upload size={15} />
            导入 JSON
            <input
              type="file"
              disabled={s.busy}
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  const value = importTemplate(await readTextFile(f, ['json']));
                  if (confirmReplace(filled > 0)) {
                    s.setTemplate(value);
                    invalidate();
                    s.notify('项目模板已导入');
                  }
                } catch (error) {
                  s.setError((error as Error).message);
                }
              }}
            />
          </label>
          <Button
            kind="secondary"
            onClick={() => {
              download(
                '项目模板.json',
                JSON.stringify(s.template, null, 2),
                'application/json;charset=utf-8',
              );
              s.notify('项目模板 JSON 已导出');
            }}
          >
            <Download size={15} />
            导出 JSON
          </Button>
          <Button
            kind="secondary"
            onClick={() => {
              download('项目模板.md', templateMarkdown(s.template));
              s.notify('项目模板 Markdown 已导出');
            }}
          >
            导出 Markdown
          </Button>
        </div>
      </div>
      <div className="split-layout template-split">
        <Panel
          title="个人项目材料"
          aside={
            <span className="tag">
              {filled} / {fields.length} 已填写
            </span>
          }
        >
          <fieldset disabled={s.busy}>
            <Field label="材料真实性标记">
              <select
                value={s.template.factMode}
                onChange={(e) => {
                  s.setTemplate({ ...s.template, factMode: e.target.value as 'real' | 'simulated' });
                  invalidate();
                }}
              >
                <option value="real">已授权、脱敏的真实项目（用户声明）</option>
                <option value="simulated">虚构模拟项目</option>
              </select>
            </Field>
          </fieldset>
          {method === 'form' ? (
            <>
              <div className="step-nav">
                {templateSections.map((section, i) => (
                  <button
                    type="button"
                    key={section.title}
                    className={step === i ? 'selected' : ''}
                    onClick={() => setStep(i)}
                  >
                    <span>{i + 1}</span>
                    {section.title}
                  </button>
                ))}
              </div>
              <fieldset disabled={s.busy}>
                {templateSections[step].fields.map(([key, label]) => (
                  <Field label={label} key={key}>
                    <textarea
                      rows={key === 'name' || key === 'industry' || key === 'role' ? 2 : 3}
                      maxLength={10000}
                      value={s.template[key]}
                      onChange={(e) => {
                        s.setTemplate({ ...s.template, [key]: e.target.value });
                        invalidate();
                      }}
                      placeholder={`填写项目${label}`}
                    />
                  </Field>
                ))}
              </fieldset>
              <div className="action-row">
                <Button kind="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
                  上一步
                </Button>
                <Button kind="secondary" disabled={step === 3} onClick={() => setStep(step + 1)}>
                  下一步 <ArrowRight size={15} />
                </Button>
                <Button
                  kind="ghost"
                  disabled={s.busy}
                  onClick={() => {
                    if (confirmReplace(filled > 0, '清空全部模板字段与相关生成结果？')) {
                      s.setTemplate(emptyTemplate());
                      invalidate();
                      s.notify('项目模板已清空');
                    }
                  }}
                >
                  清空模板
                </Button>
              </div>
            </>
          ) : (
            <fieldset disabled={s.busy}>
              <Field label="粘贴已有项目背景">
                <textarea
                  rows={19}
                  maxLength={40000}
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  placeholder="粘贴已授权、脱敏的项目材料。"
                />
              </Field>
              <Notice tone="warn">
                {s.demo
                  ? '本地演示将加载示例项目模板。'
                  : '此操作会向所配置 AI 服务商发送自由文本。提取后请逐项核对事实。'}
              </Notice>
              <GenerateButton
                disabled={!freeText.trim() && !s.demo}
                onClick={async () => {
                  if (!confirmReplace(filled > 0, '提取结果将替换模板，请先导出需要保留的内容。继续？'))
                    return;
                  const result = await s.execute('template-extract', {
                    original: freeText,
                    factMode: s.template.factMode,
                  });
                  if (result) {
                    s.setTemplate(result);
                    invalidate();
                    setMethod('form');
                    setStep(0);
                  }
                }}
              >
                {s.demo ? '加载演示提取结果' : '提取项目模板'}
              </GenerateButton>
            </fieldset>
          )}
        </Panel>
        <div>
          <Panel title="材料检查与论文应用">
            <div className="template-intro">
              <div className="empty-icon">
                <CheckCircle2 size={27} />
              </div>
              <h3>先检查材料，再开始写作</h3>
              <p>检查项目背景、技术方案和实施效果，让材料更好地支撑论文主题。</p>
            </div>
            <div className="action-row">
              <Button kind="secondary" disabled={s.busy} onClick={localCheck}>
                本地完整性检查
              </Button>
              <GenerateButton
                onClick={async () => {
                  const result = await s.execute('template-check', { template: s.template });
                  if (result) s.setTemplateCheck(result);
                }}
              >
                {s.demo ? '加载演示 AI 检查' : 'AI 检查与优化建议'}
              </GenerateButton>
            </div>
            {s.templateCheck ? (
              <CheckResult value={s.templateCheck} />
            ) : (
              <Empty title="检查结果将在这里展示">本地检查字段完整性，AI 检查提供材料分析与优化建议。</Empty>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
