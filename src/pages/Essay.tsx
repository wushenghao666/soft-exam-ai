import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Upload, Layers3 } from 'lucide-react';
import { useSession } from '../stores/Session';
import { demoTopic, demoEssay, demoTemplate } from '../fixtures/demo';
import { essayThemes } from '../constants/knowledge';
import { essayDimensions } from '../constants/scoring';
import { readTextFile, countWords } from '../utils/text';
import {
  PageHeading,
  Panel,
  Field,
  Notice,
  Button,
  GenerateButton,
  Empty,
  ExportTools,
  confirmReplace,
  BulletList,
} from '../components/ui';
import { EssayResult, DraftResult, CheckResult } from '../components/Results';
import { QuestionLibrary } from '../components/QuestionLibrary';
import type { Task, TemplateCheck } from '../schemas';
import { TemplatePage } from './Template';
import { suppliedEssays, suppliedEssaySource } from '../fixtures/pastQuestions';

export function EssayPage() {
  const s = useSession();
  const [params, setParams] = useSearchParams();
  const mode = params.get('tab') || 'topic';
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
  const selectTopic = (value: typeof demoTopic, source: string) => {
    s.setTopic(value);
    s.setTopicSource(source);
    s.setEssayEvaluation(undefined);
    s.setDraft(undefined);
    setCheck(undefined);
  };
  const setTopic = (title: string, requirements: string[]) => {
    selectTopic(
      { title, requirements, background: '', knowledge: [], outline: [], tips: [] },
      '用户录入题目，来源需自行核对',
    );
  };
  const loadTopic = () => {
    if (confirmReplace(!!s.topic))
      selectTopic(structuredClone(suppliedEssays[0].question), suppliedEssaySource);
  };
  const generateTopic = async () => {
    if (!confirmReplace(!!s.topic)) return;
    const result = await s.execute('essay-topic', {
      subject: '系统架构设计师',
      theme,
      difficulty,
      direction,
      industry,
      request,
    });
    if (result) selectTopic(result, s.demo ? '内置原创模拟' : 'AI 模拟命题，非官方真题');
  };
  const evaluate = async () => {
    if (!s.topic?.title.trim() || !s.topic.requirements.some((v) => v.trim()) || !s.body.trim()) {
      s.setError('请填写论文题目、完整论述要求与正文');
      return;
    }
    s.setEssayEvaluation(undefined);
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
    if (!s.topic?.title.trim() || !s.topic.requirements.length) {
      s.setError('请先填写题目和论述要求');
      return;
    }
    if (!s.template.name.trim()) {
      s.setError('请先在“项目模板”标签填写项目名称与材料，或填入虚构示例模板');
      return;
    }
    if (task === 'essay-revise' && !paragraph.trim()) {
      s.setError('请填写要重写的原段落');
      return;
    }
    if (task === 'essay-consistency' && !(s.body || s.draft?.markdown)) {
      s.setError('请先生成参考论文或填写待检查正文');
      return;
    }
    if (
      task !== 'essay-consistency' &&
      !confirmReplace(!!s.draft, '新生成内容会替换右侧结果，请先导出需要保留的内容。是否继续？')
    )
      return;
    const result = await s.execute(task as Task, {
      topic: s.topic,
      template: s.template,
      style,
      targetWords,
      request,
      section,
      original: paragraph,
      body: s.draft?.markdown || s.body,
      abstract: s.abstract,
    });
    if (result) {
      if (task === 'essay-consistency') setCheck(result as TemplateCheck);
      else {
        s.setDraft(result as NonNullable<typeof s.draft>);
        setCheck(undefined);
      }
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="ESSAY WRITING"
        title="论文训练"
        description="从切题性到技术实践，围绕已有项目事实构建你的论述。"
        children={
          <Button kind="secondary" disabled={s.busy} onClick={loadTopic}>
            填入真题
          </Button>
        }
      />
      <div className="tabs" role="tablist">
        {[
          ['topic', '模拟命题'],
          ['evaluate', '智能批改'],
          ['template', '项目模板'],
          ['reference', '模板参考论文'],
        ].map(([key, label]) => (
          <button
            type="button"
            role="tab"
            aria-selected={mode === key}
            key={key}
            onClick={() => setParams({ tab: key })}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 'template' ? (
        <TemplatePage />
      ) : (
        <>
          {s.demo && (
            <Notice tone="warn">
              本地演示仅展示预置论文题、示例论文评价和基于虚构示例模板的参考内容。不会评价或改写你的自定义材料；真实任务请切换真实模型。
            </Notice>
          )}
          <div className="split-layout">
            <div>
              <QuestionLibrary kind="essay" onSelect={selectTopic} />
              <Panel title={mode === 'topic' ? '论文命题设置' : '题目与论述要求'}>
                <fieldset disabled={s.busy}>
                  {mode === 'topic' ? (
                    <>
                      <Field label="论文主题">
                        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                          {essayThemes.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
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
                          <input
                            value={direction}
                            maxLength={300}
                            onChange={(e) => setDirection(e.target.value)}
                          />
                        </Field>
                      </div>
                      <Field label="项目领域">
                        <input
                          maxLength={500}
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                        />
                      </Field>
                      <Field label="自定义命题要求">
                        <textarea
                          rows={4}
                          maxLength={5000}
                          value={request}
                          onChange={(e) => setRequest(e.target.value)}
                        />
                      </Field>
                      <GenerateButton onClick={() => void generateTopic()}>
                        {s.demo ? '加载演示论文题' : '生成论文模拟题'}
                      </GenerateButton>
                    </>
                  ) : (
                    <>
                      <Field label="论文题目">
                        <input
                          maxLength={500}
                          value={s.topic?.title || ''}
                          onChange={(e) => setTopic(e.target.value, s.topic?.requirements || [])}
                          placeholder="输入真题或模拟题标题"
                        />
                      </Field>
                      <Field label="完整论述要求（每行一项）">
                        <textarea
                          rows={5}
                          maxLength={10000}
                          value={s.topic?.requirements.join('\n') || ''}
                          onChange={(e) =>
                            setTopic(s.topic?.title || '', e.target.value.split('\n').filter(Boolean))
                          }
                          placeholder="完整保留题目的分项要求，不仅填写论文标题"
                        />
                      </Field>
                    </>
                  )}
                </fieldset>
              </Panel>
              {mode === 'evaluate' && (
                <Panel
                  title="论文作答"
                  aside={<span className="tag">{countWords(s.abstract + s.body)} 字 / 词</span>}
                >
                  <fieldset disabled={s.busy}>
                    <div className="action-row">
                      <Button
                        kind="ghost"
                        onClick={() => {
                          if (confirmReplace(!!s.body || !!s.abstract)) {
                            s.setBody(demoEssay);
                            s.setAbstract('');
                            s.setEssayEvaluation(undefined);
                          }
                        }}
                      >
                        填入示例论文
                      </Button>
                      <label className="button secondary file-button">
                        <Upload size={15} />
                        导入 TXT / MD
                        <input
                          type="file"
                          disabled={s.busy}
                          accept=".txt,.md"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f) return;
                            try {
                              const text = await readTextFile(f, ['txt', 'md']);
                              if (confirmReplace(!!s.body)) {
                                s.setBody(text);
                                s.setEssayEvaluation(undefined);
                              }
                            } catch (err) {
                              s.setError((err as Error).message);
                            }
                          }}
                        />
                      </label>
                    </div>
                    <Field label="论文摘要（可选）">
                      <textarea
                        rows={4}
                        maxLength={5000}
                        value={s.abstract}
                        onChange={(e) => {
                          s.setAbstract(e.target.value);
                          s.setEssayEvaluation(undefined);
                        }}
                      />
                    </Field>
                    <Field label="论文正文">
                      <textarea
                        rows={19}
                        maxLength={40000}
                        value={s.body}
                        onChange={(e) => {
                          s.setBody(e.target.value);
                          s.setEssayEvaluation(undefined);
                        }}
                        placeholder="填写独立完成的论文，获取基于原文证据的模拟评价"
                      />
                    </Field>
                    <Field label="自定义评价规则（补充建议，不改变平台满分）">
                      <textarea
                        rows={3}
                        maxLength={5000}
                        value={customRules}
                        onChange={(e) => {
                          setCustomRules(e.target.value);
                          s.setEssayEvaluation(undefined);
                        }}
                      />
                    </Field>
                    <div className="action-row">
                      <GenerateButton onClick={() => void evaluate()}>
                        {s.demo ? '加载演示论文评价' : '提交论文智能批改'}
                      </GenerateButton>
                      <Button
                        kind="ghost"
                        onClick={() => {
                          if (confirmReplace(!!s.body || !!s.abstract, '清空摘要、正文与评价？')) {
                            s.setBody('');
                            s.setAbstract('');
                            s.setEssayEvaluation(undefined);
                          }
                        }}
                      >
                        清空作答
                      </Button>
                    </div>
                  </fieldset>
                  <details className="scoring-rules">
                    <summary>查看平台模拟评分规则（75分）</summary>
                    <ul>
                      {essayDimensions.map((d) => (
                        <li key={d.id}>
                          {d.name}：{d.maxScore}分
                        </li>
                      ))}
                    </ul>
                    <p>非官方评分细则；模型评分有主观性，不能用于判断考试通过与否。</p>
                  </details>
                </Panel>
              )}
              {mode === 'reference' && (
                <Panel
                  title="项目事实与写作设置"
                  aside={
                    <Link to="/essay?tab=template" className="inline-link">
                      <Layers3 size={15} />
                      编辑模板
                    </Link>
                  }
                >
                  <Notice tone={s.template.factMode === 'real' ? 'warn' : 'safe'}>
                    {s.template.name
                      ? `当前模板：${s.template.name} · ${s.template.factMode === 'real' ? '用户声明的脱敏真实材料' : '虚构模拟项目'}`
                      : '尚未填写项目模板。先整理已有项目事实，再进行参考写作。'}
                  </Notice>
                  <Button
                    kind="secondary"
                    disabled={s.busy}
                    onClick={() => {
                      if (confirmReplace(!!s.template.name, '虚构示例将替换当前模板，是否继续？')) {
                        s.setTemplate(structuredClone(demoTemplate));
                        s.setDraft(undefined);
                        s.setEssayEvaluation(undefined);
                        s.setTemplateCheck(undefined);
                        setCheck(undefined);
                      }
                    }}
                  >
                    填入虚构示例模板
                  </Button>
                  {s.template.name && (
                    <div className="template-preview">
                      <strong>{s.template.role || '本人角色待补充'}</strong>
                      <p>{s.template.architecture || '整体架构待补充'}</p>
                    </div>
                  )}
                  <fieldset disabled={s.busy}>
                    <div className="form-grid">
                      <Field label="写作风格">
                        <input value={style} maxLength={500} onChange={(e) => setStyle(e.target.value)} />
                      </Field>
                      <Field label="训练目标字数（非官方规定）">
                        <input
                          type="number"
                          min="500"
                          max="6000"
                          value={targetWords}
                          onChange={(e) =>
                            setTargetWords(Math.max(500, Math.min(6000, Number(e.target.value) || 500)))
                          }
                        />
                      </Field>
                    </div>
                    <Field label="论述方向 / 强化要求">
                      <textarea
                        rows={4}
                        maxLength={5000}
                        value={request}
                        onChange={(e) => setRequest(e.target.value)}
                        placeholder="例如：强化架构权衡与验证过程，不增加模板之外的技术或指标"
                      />
                    </Field>
                    <div className="action-row">
                      <GenerateButton onClick={() => void generate('essay-outline')}>
                        生成论文提纲
                      </GenerateButton>
                      <GenerateButton onClick={() => void generate('essay-reference')}>
                        生成完整参考论文
                      </GenerateButton>
                    </div>
                    <details className="advanced">
                      <summary>局部写作与一致性检查</summary>
                      <Field label="指定章节">
                        <input value={section} maxLength={500} onChange={(e) => setSection(e.target.value)} />
                      </Field>
                      <GenerateButton onClick={() => void generate('essay-section')}>
                        仅生成指定章节
                      </GenerateButton>
                      <Field label="待重写段落">
                        <textarea
                          rows={5}
                          maxLength={8000}
                          value={paragraph}
                          onChange={(e) => setParagraph(e.target.value)}
                        />
                      </Field>
                      <div className="action-row">
                        <GenerateButton onClick={() => void generate('essay-revise')}>
                          重写段落
                        </GenerateButton>
                        <GenerateButton onClick={() => void generate('essay-consistency')}>
                          检查项目事实一致性
                        </GenerateButton>
                      </div>
                      <p className="muted">
                        局部生成会替换右侧结果，请先导出需要保留的内容。AI
                        复核不是确定性保证，仍需人工逐项检查。
                      </p>
                    </details>
                  </fieldset>
                </Panel>
              )}
              <Notice>
                项目名称、周期、角色、架构、技术栈、规模和实施效果不得擅自变化；缺失信息应标注“待补充”，不要为论文完整性编造项目经历。
              </Notice>
            </div>
            <Panel
              title={mode === 'topic' ? '论文训练题' : mode === 'evaluate' ? '多维评价与批注' : '参考内容'}
            >
              {mode === 'topic' ? (
                !s.topic ? (
                  <Empty title="从一个主题开始">选择论文真题，或按知识点生成模拟题与写作结构。</Empty>
                ) : (
                  <>
                    <span className="tag">{s.topicSource}</span>
                    <h3>{s.topic.title}</h3>
                    <p>{s.topic.background}</p>
                    <BulletList title="核心与分项论述要求" items={s.topic.requirements} />
                    <BulletList title="考查知识点" items={s.topic.knowledge} />
                    <BulletList title="建议论文结构" items={s.topic.outline} />
                    <BulletList title="写作注意事项" items={s.topic.tips} />
                    <ExportTools
                      text={`# ${s.topic.title}\n\n${s.topic.background}\n\n## 要求\n${s.topic.requirements.join('\n')}\n\n## 提纲\n${s.topic.outline.join('\n')}\n\n## 提示\n${s.topic.tips.join('\n')}`}
                      name="论文题目"
                    />
                    <div className="action-row">
                      <Button kind="secondary" onClick={() => setParams({ tab: 'evaluate' })}>
                        开始自主写作
                      </Button>
                      <Button kind="secondary" onClick={() => setParams({ tab: 'reference' })}>
                        按模板生成参考论文
                      </Button>
                    </div>
                  </>
                )
              ) : mode === 'evaluate' ? (
                s.essayEvaluation ? (
                  <EssayResult value={s.essayEvaluation} />
                ) : (
                  <Empty title="好的反馈，来自具体的原文">
                    填写论文及命题要求，查看维度评分、覆盖情况与重点段落批注。
                  </Empty>
                )
              ) : s.draft ? (
                <>
                  <Notice tone="warn">
                    {s.demo
                      ? '这是固定演示内容，仅对应虚构示例模板，不是对当前自定义模板的生成结果。'
                      : 'AI 参考写作，仅用于学习。事实约束通过 Prompt 与 AI 复核降低虚构风险，不保证完全准确，需人工核对。'}
                  </Notice>
                  <DraftResult value={s.draft} />
                  {check && <CheckResult value={check} />}
                </>
              ) : (
                <Empty title="一份模板，连接不同主题">
                  填好项目材料，先分析支撑性，再生成提纲或参考论文。
                </Empty>
              )}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
