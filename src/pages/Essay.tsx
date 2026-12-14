import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSession } from '../stores/Session';
import { demoTopic, demoEssay, demoTemplate } from '../fixtures/demo';
import { suppliedEssays } from '../fixtures/pastQuestions';
import { essayThemes } from '../constants/knowledge';
import { essayDimensions } from '../constants/scoring';
import { essayTopicSchema, type EssayTopic, type TemplateCheck } from '../schemas';
import { readTextFile, countWords } from '../utils/text';
import {
  PageHeading,
  Panel,
  Field,
  Button,
  GenerateButton,
  Empty,
  Markdown,
  confirmReplace,
} from '../components/ui';
import { TopicDialog, type TopicSource } from '../components/TopicDialog';
import { ManualInput, type InputMethod } from '../components/ManualInput';
import { TemplateRequiredDialog } from '../components/TemplateRequiredDialog';
import { PresetPicker } from '../components/PresetPicker';
import { EssayResult, DraftResult, CheckResult } from '../components/Results';
import { TemplatePage } from './Template';
import { missingTemplateFields, parseEssayText } from '../utils/questionInput';

const blankTopic = (): EssayTopic => ({
  title: '',
  background: '',
  requirements: [],
  knowledge: [],
  outline: [],
  tips: [],
});
export function EssayPage() {
  const s = useSession();
  const [params, setParams] = useSearchParams();
  const mode = ['writing', 'template', 'reference'].includes(params.get('tab') || '') ? 'writing' : 'answer';
  const missing = missingTemplateFields(s.template);
  const [templateRequired, setTemplateRequired] = useState(mode === 'writing' && missing.length > 0);
  const [editingTemplate, setEditingTemplate] = useState(missing.length > 0);
  const [choosing, setChoosing] = useState(!s.topic && mode === 'answer');
  const [source, setSource] = useState<TopicSource>('ai');
  const [selected, setSelected] = useState('builtin:essay-1');
  const [manual, setManual] = useState<EssayTopic>(blankTopic);
  const [inputMethod, setInputMethod] = useState<InputMethod>('structured');
  const [fullText, setFullText] = useState('');
  const [subject, setSubject] = useState('软考');
  const [theme, setTheme] = useState(essayThemes[0]);
  const [difficulty, setDifficulty] = useState('中等');
  const [direction, setDirection] = useState('企业级应用架构');
  const [industry, setIndustry] = useState('公开模拟项目');
  const [request, setRequest] = useState('');
  const [style, setStyle] = useState('正式、清晰、以实践为中心');
  const [targetWords, setTargetWords] = useState(2500);
  const [section, setSection] = useState('架构方案与技术权衡');
  const [paragraph, setParagraph] = useState('');
  const [customRules, setCustomRules] = useState('');
  const [check, setCheck] = useState<TemplateCheck>();
  const selectTopic = (value: EssayTopic, origin: string) => {
    s.setTopic(value);
    s.setTopicSource(origin);
    s.setBody('');
    s.setAbstract('');
    s.setEssayEvaluation(undefined);
    s.setDraft(undefined);
    setCheck(undefined);
    setChoosing(false);
    s.setError('');
    s.notify('论文题目已确认');
    setParams({ tab: mode });
  };
  const openChooser = () => {
    if (!confirmReplace(!!s.topic, '更换题目会清空当前论文与结果，是否继续？')) return;
    setChoosing(true);
    setTemplateRequired(false);
    s.setError('');
  };
  const confirm = async () => {
    if (source === 'preset') {
      const entry = selected.startsWith('builtin:')
        ? suppliedEssays.find((e) => e.id === selected.slice(8))
        : s.essayBank.find((e) => e.id === selected);
      if (entry) selectTopic(structuredClone(entry.question), entry.source);
    } else if (source === 'manual') {
      let value = manual;
      try {
        if (inputMethod === 'text') value = parseEssayText(fullText);
      } catch (error) {
        s.setError((error as Error).message);
        return;
      }
      const result = essayTopicSchema.safeParse(value);
      if (!result.success) {
        s.setError('请填写论文题目、命题背景与完整论述要求。');
        return;
      }
      selectTopic(result.data, '自主输入题目');
    } else {
      const result = await s.execute('essay-topic', {
        subject: subject.trim() || '软考',
        theme,
        difficulty,
        direction,
        industry,
        request,
      });
      if (result) selectTopic(result, s.demo ? '原创模拟 · 本地演示' : 'AI 模拟命题');
    }
  };
  const evaluate = async () => {
    if (!s.topic || !s.body.trim()) {
      s.setError('请填写论文正文');
      return;
    }
    if (s.demo && (s.topic.title !== demoTopic.title || s.body !== demoEssay)) {
      s.setError('请在模型配置中切换真实模型，批改当前论文。');
      return;
    }
    const result = await s.execute('essay-evaluate', {
      topic: s.topic,
      abstract: s.abstract,
      body: s.body,
      template: s.template,
      customRules,
      actualWords: countWords(s.abstract + s.body),
      targetWords,
    });
    if (result) s.setEssayEvaluation(result);
  };
  const generate = async (
    task: 'essay-outline' | 'essay-reference' | 'essay-section' | 'essay-revise' | 'essay-consistency',
  ) => {
    if (missing.length) {
      setTemplateRequired(true);
      return;
    }
    if (!s.topic) {
      setChoosing(true);
      return;
    }
    if (task === 'essay-revise' && !paragraph.trim()) {
      s.setError('请填写要重写的原段落');
      return;
    }
    if (task === 'essay-consistency' && !(s.body || s.draft?.markdown)) {
      s.setError('请填写正文或生成参考论文');
      return;
    }
    if (
      s.demo &&
      (s.topic.title !== demoTopic.title || JSON.stringify(s.template) !== JSON.stringify(demoTemplate))
    ) {
      s.setError('请切换真实模型处理当前材料；演示流程可使用原创模拟题和示例项目模板。');
      return;
    }
    if (task !== 'essay-consistency' && !confirmReplace(!!s.draft, '生成结果将替换当前参考内容，是否继续？'))
      return;
    const input = {
      topic: s.topic,
      template: s.template,
      style,
      targetWords,
      request,
      section,
      original: paragraph,
      body: s.draft?.markdown || s.body,
      abstract: s.abstract,
    };
    if (task === 'essay-consistency') {
      const value = await s.execute(task, input);
      if (value) setCheck(value);
    } else {
      const value = await s.execute(task, input);
      if (value) {
        s.setDraft(value);
        setCheck(undefined);
      }
    }
  };
  return (
    <div className="practice-page">
      <PageHeading eyebrow="ESSAY WRITING" title="论文训练" description="围绕项目经验，完成论述与参考写作。">
        {s.topic && (
          <Button kind="secondary" disabled={s.busy} onClick={openChooser}>
            更换题目
          </Button>
        )}
      </PageHeading>
      <div className="tabs" role="tablist" aria-label="论文训练">
        {[
          ['answer', '论文作答'],
          ['writing', '模板写作'],
        ].map(([key, label]) => (
          <button
            type="button"
            role="tab"
            key={key}
            aria-selected={mode === key}
            disabled={s.busy}
            onClick={() => {
              setParams({ tab: key });
              if (key === 'writing') {
                setChoosing(false);
                if (missing.length) {
                  setEditingTemplate(true);
                  setTemplateRequired(true);
                }
              } else if (!s.topic) setChoosing(true);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {choosing && (
        <TopicDialog
          title="开始论文练习"
          source={source}
          onSource={(v) => {
            setSource(v);
            s.setError('');
          }}
          onClose={() => {
            setChoosing(false);
            s.setError('');
          }}
          onConfirm={() => void confirm()}
        >
          {source === 'ai' ? (
            <>
              <Field label="考试科目">
                <input
                  maxLength={100}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="填写本次训练的软考科目"
                />
              </Field>
              <Field label="论文主题">
                <input
                  list="essay-themes"
                  maxLength={500}
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="填写论文主题，或选择常用主题"
                />
                <datalist id="essay-themes">
                  {essayThemes.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </Field>
              <div className="form-grid">
                <Field label="难度">
                  <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                    <option>基础</option>
                    <option>中等</option>
                    <option>进阶</option>
                  </select>
                </Field>
                <Field label="技术方向">
                  <input maxLength={300} value={direction} onChange={(e) => setDirection(e.target.value)} />
                </Field>
              </div>
              <Field label="项目领域">
                <input maxLength={500} value={industry} onChange={(e) => setIndustry(e.target.value)} />
              </Field>
              <Field label="自定义命题要求">
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                />
              </Field>
              {s.demo && <p className="mode-caption">本地演示将加载一道原创模拟论文题。</p>}
            </>
          ) : source === 'preset' ? (
            <PresetPicker kind="essay" selected={selected} onSelect={setSelected} />
          ) : (
            <ManualInput
              kind="essay"
              method={inputMethod}
              onMethod={setInputMethod}
              text={fullText}
              onText={setFullText}
              onImportStructured={(background) => {
                if (!confirmReplace(!!manual.background.trim(), '导入将替换命题背景，是否继续？'))
                  return false;
                setManual({ ...manual, background });
                return true;
              }}
            >
              <Field label="论文题目">
                <input
                  maxLength={500}
                  value={manual.title}
                  onChange={(e) => setManual({ ...manual, title: e.target.value })}
                />
              </Field>
              <Field label="命题背景">
                <textarea
                  rows={5}
                  maxLength={20000}
                  value={manual.background}
                  onChange={(e) => setManual({ ...manual, background: e.target.value })}
                />
              </Field>
              <Field label="完整论述要求（每行一项）">
                <textarea
                  rows={5}
                  maxLength={15000}
                  value={manual.requirements.join('\n')}
                  onChange={(e) =>
                    setManual({ ...manual, requirements: e.target.value.split('\n').filter(Boolean) })
                  }
                />
              </Field>
            </ManualInput>
          )}
        </TopicDialog>
      )}
      {templateRequired && (
        <TemplateRequiredDialog
          missing={missing}
          onClose={() => setTemplateRequired(false)}
          onFill={() => {
            setTemplateRequired(false);
            setEditingTemplate(true);
            window.requestAnimationFrame(() => {
              const editor = document.getElementById('template-materials');
              editor?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
              editor?.querySelector<HTMLTextAreaElement>('textarea')?.focus({ preventScroll: true });
            });
          }}
        />
      )}
      {mode === 'writing' && (
        <details
          id="template-materials"
          className="template-editor"
          open={editingTemplate}
          onToggle={(event) => setEditingTemplate(event.currentTarget.open)}
        >
          <summary>
            项目模板 <span className="tag">{s.template.name || '填写项目材料'}</span>
          </summary>
          <TemplatePage />
        </details>
      )}
      {s.topic ? (
        <div className="practice-column">
          <Panel title={s.topic.title} aside={<span className="tag">{s.topicSource}</span>}>
            <Markdown text={s.topic.background} />
            <h3>论述要求</h3>
            <ol>
              {s.topic.requirements.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ol>
          </Panel>
          {mode === 'answer' ? (
            <>
              <Panel
                title="论文作答"
                aside={<span className="tag">{countWords(s.abstract + s.body)} 字 / 词</span>}
              >
                <fieldset disabled={s.busy}>
                  <Field label="论文摘要">
                    <textarea
                      rows={4}
                      maxLength={5000}
                      value={s.abstract}
                      onChange={(e) => {
                        s.setAbstract(e.target.value);
                        s.setEssayEvaluation(undefined);
                      }}
                      placeholder="概述项目背景、个人职责和论文主要内容…"
                    />
                  </Field>
                  <Field label="论文正文">
                    <textarea
                      className="answer-editor essay-editor"
                      rows={24}
                      maxLength={45000}
                      value={s.body}
                      onChange={(e) => {
                        s.setBody(e.target.value);
                        s.setEssayEvaluation(undefined);
                        setCheck(undefined);
                      }}
                      placeholder="结合项目实践，逐项展开论述…"
                    />
                  </Field>
                  <div className="answer-meta">
                    <label className="button ghost file-button">
                      导入论文 TXT / Markdown
                      <input
                        type="file"
                        accept=".txt,.md"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const text = await readTextFile(file, ['txt', 'md']);
                            if (confirmReplace(!!s.body, '导入将替换论文正文，是否继续？')) {
                              s.setBody(text);
                              s.setEssayEvaluation(undefined);
                              s.notify('论文正文已导入');
                            }
                          } catch (error) {
                            s.setError((error as Error).message);
                          }
                        }}
                      />
                    </label>
                    {s.demo && s.topic.title === demoTopic.title && (
                      <Button
                        kind="ghost"
                        onClick={() => {
                          if (confirmReplace(!!s.body, '示例论文将替换当前正文，是否继续？')) {
                            s.setBody(demoEssay);
                            s.setAbstract('');
                            s.setEssayEvaluation(undefined);
                            s.notify('示例论文已填入');
                          }
                        }}
                      >
                        使用示例论文
                      </Button>
                    )}
                  </div>
                  <details className="optional-settings">
                    <summary>评价规则</summary>
                    <Field label="自定义评价规则">
                      <textarea
                        rows={3}
                        maxLength={8000}
                        value={customRules}
                        onChange={(e) => {
                          setCustomRules(e.target.value);
                          s.setEssayEvaluation(undefined);
                        }}
                        placeholder="默认使用 AI 模拟评价，可补充评价重点。"
                      />
                    </Field>
                    <ul className="help-list">
                      {essayDimensions.map((v) => (
                        <li key={v.id}>
                          {v.name} · {v.maxScore} 分
                        </li>
                      ))}
                    </ul>
                  </details>
                  <div className="practice-actions">
                    <GenerateButton onClick={() => void evaluate()}>批改论文</GenerateButton>
                  </div>
                </fieldset>
              </Panel>
              {s.essayEvaluation && (
                <Panel title="论文批改结果">
                  <EssayResult value={s.essayEvaluation} />
                </Panel>
              )}
            </>
          ) : (
            <>
              <Panel
                title="模板写作"
                aside={<span className="tag">{s.template.name || '请填写项目模板'}</span>}
              >
                <fieldset disabled={s.busy}>
                  <div className="form-grid">
                    <Field label="写作风格">
                      <input maxLength={500} value={style} onChange={(e) => setStyle(e.target.value)} />
                    </Field>
                    <Field label="目标字数">
                      <input
                        type="number"
                        min={500}
                        max={5000}
                        step={100}
                        value={targetWords}
                        onChange={(e) => setTargetWords(Number(e.target.value))}
                      />
                    </Field>
                  </div>
                  <Field label="写作要求">
                    <textarea
                      rows={3}
                      maxLength={5000}
                      value={request}
                      onChange={(e) => setRequest(e.target.value)}
                      placeholder="例如：强化架构权衡、实施过程与验证方法。"
                    />
                  </Field>
                  <div className="practice-actions">
                    <Button kind="secondary" disabled={s.busy} onClick={() => void generate('essay-outline')}>
                      生成论文提纲
                    </Button>
                    <GenerateButton onClick={() => void generate('essay-reference')}>
                      生成参考论文
                    </GenerateButton>
                  </div>
                  <details className="optional-settings">
                    <summary>章节写作与段落优化</summary>
                    <Field label="指定章节">
                      <input maxLength={500} value={section} onChange={(e) => setSection(e.target.value)} />
                    </Field>
                    <Button kind="secondary" disabled={s.busy} onClick={() => void generate('essay-section')}>
                      生成指定章节
                    </Button>
                    <Field label="原段落">
                      <textarea
                        rows={5}
                        maxLength={10000}
                        value={paragraph}
                        onChange={(e) => setParagraph(e.target.value)}
                      />
                    </Field>
                    <Button kind="secondary" disabled={s.busy} onClick={() => void generate('essay-revise')}>
                      优化段落
                    </Button>
                  </details>
                  <div className="practice-actions">
                    <Button
                      kind="secondary"
                      disabled={s.busy}
                      onClick={() => void generate('essay-consistency')}
                    >
                      检查项目事实一致性
                    </Button>
                  </div>
                </fieldset>
              </Panel>
              {s.draft && (
                <Panel title="参考写作结果">
                  <DraftResult value={s.draft} />
                </Panel>
              )}
              {check && (
                <Panel title="项目事实一致性">
                  <CheckResult value={check} />
                </Panel>
              )}
            </>
          )}
        </div>
      ) : (
        <Empty title="准备一次论文练习">
          选择题目来源，结合项目经验开始写作。
          {!choosing && <Button onClick={() => setChoosing(true)}>选择题目</Button>}
        </Empty>
      )}
    </div>
  );
}
