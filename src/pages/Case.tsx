import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Upload, ArrowRight, Trash2 } from 'lucide-react';
import { useSession } from '../stores/Session';
import { caseSchema, type Case as CaseType } from '../schemas';
import { demoCase, demoAnswers } from '../fixtures/demo';
import { suppliedCase, suppliedCaseSource } from '../fixtures/pastQuestions';
import { knowledgeAreas } from '../constants/knowledge';
import {
  PageHeading,
  Panel,
  Field,
  Notice,
  Button,
  GenerateButton,
  Empty,
  ExportTools,
  Markdown,
  confirmReplace,
} from '../components/ui';
import { CaseResult } from '../components/Results';
import { QuestionLibrary } from '../components/QuestionLibrary';
import { caseMarkdown } from '../utils/format';
import { readTextFile, countWords } from '../utils/text';

export function CasePage() {
  const s = useSession();
  const [params, setParams] = useSearchParams();
  const mode = params.get('tab') || 'generate';
  const [areas, setAreas] = useState(['软件架构设计', '质量属性']);
  const [difficulty, setDifficulty] = useState('中等');
  const [scenario, setScenario] = useState('社区便民服务平台（模拟）');
  const [count, setCount] = useState(3);
  const [kind, setKind] = useState('综合分析');
  const [request, setRequest] = useState('');
  const [includeReference, setIncludeReference] = useState(true);
  const [includeRubric, setIncludeRubric] = useState(true);
  const [editing, setEditing] = useState(false);
  const [standard, setStandard] = useState('');
  const replaceCase = (value: CaseType, source = '手动录入题面，来源需自行核对') => {
    s.setCaseData(value);
    s.setCaseSource(source);
    s.setAnswers({});
    s.setCaseEvaluation(undefined);
    setEditing(false);
  };
  const load = () => {
    if (!confirmReplace(!!s.caseData || Object.values(s.answers).some(Boolean))) return;
    replaceCase(structuredClone(suppliedCase), suppliedCaseSource);
  };
  const manual = () => {
    if (!confirmReplace(!!s.caseData)) return;
    replaceCase({
      title: '手动录入案例题',
      background: '',
      requirements: [],
      conditions: [],
      questions: [
        {
          id: '1',
          prompt: '',
          maxScore: 10,
          knowledge: [],
          reference: '待生成',
          rubric: [],
          explanation: '待生成',
        },
      ],
    });
    setEditing(true);
  };
  const update = (next: CaseType) => {
    s.setCaseData(next);
    s.setCaseSource('用户编辑题面，来源需自行核对');
    s.setCaseEvaluation(undefined);
  };
  const generate = async () => {
    if (!areas.length) {
      s.setError('请至少选择一个知识点');
      return;
    }
    if (!confirmReplace(!!s.caseData)) return;
    const value = await s.execute('case-generate', {
      subject: '系统架构设计师',
      knowledge: areas,
      difficulty,
      scenario,
      questionCount: count,
      type: kind,
      totalScore: 25,
      includeReference,
      includeRubric,
      request,
      previousCase: s.caseData?.title,
    });
    if (value) replaceCase(value, s.demo ? '内置原创模拟' : 'AI 模拟命题，非官方真题');
  };
  const reference = async () => {
    if (!s.caseData) return;
    const parsed = caseSchema.safeParse(s.caseData);
    if (!parsed.success) {
      s.setError('请填写完整背景、题干与合法分值（总分≤100），题号不可重复');
      return;
    }
    const value = await s.execute('case-reference', { case: s.caseData, standard });
    if (value) {
      s.setCaseData(value);
      if (s.demo) s.setCaseSource('内置原创模拟');
      s.setCaseEvaluation(undefined);
    }
  };
  const evaluate = async () => {
    if (!s.caseData || !caseSchema.safeParse(s.caseData).success) {
      s.setError('请补全题目，并检查分值');
      return;
    }
    if (!Object.values(s.answers).some((v) => v.trim())) {
      s.setError('请先填写至少一道小题的答案，或填入示例作答');
      return;
    }
    s.setCaseEvaluation(undefined);
    const value = await s.execute('case-evaluate', { case: s.caseData, answers: s.answers, standard });
    if (value) s.setCaseEvaluation(value);
  };
  return (
    <>
      <PageHeading
        eyebrow="CASE STUDY"
        title="案例分析训练"
        description="围绕知识点练习，在逐题反馈中看见技术理解与答题表达的差距。"
        children={
          <Button kind="secondary" disabled={s.busy} onClick={load}>
            填入真题
          </Button>
        }
      />
      <div className="tabs" role="tablist">
        {[
          ['generate', '模拟命题'],
          ['grade', '作答与批改'],
          ['reference', '参考答案'],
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
      {s.demo && (
        <Notice tone="warn">
          当前为本地演示：命题、答案与评分加载固定原创素材，不评价任意新输入，也不按所选知识点重新命题。要处理你的题目或作答，请切换真实模型。
        </Notice>
      )}
      <div className="split-layout">
        <div>
          <QuestionLibrary kind="case" onSelect={replaceCase} />
          {mode === 'generate' ? (
            <Panel title="设置训练方向" aside={<span className="tag">系统架构设计师</span>}>
              <fieldset disabled={s.busy}>
                <div className="field">
                  <span>
                    考查知识点 <small>可多选</small>
                  </span>
                  <div className="knowledge-chips">
                    {knowledgeAreas.map((area) => (
                      <button
                        type="button"
                        key={area}
                        aria-pressed={areas.includes(area)}
                        className={areas.includes(area) ? 'selected' : ''}
                        onClick={() =>
                          setAreas(areas.includes(area) ? areas.filter((v) => v !== area) : [...areas, area])
                        }
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-grid">
                  <Field label="题目难度">
                    <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                      <option>基础</option>
                      <option>中等</option>
                      <option>进阶</option>
                    </select>
                  </Field>
                  <Field label="小题数量（同一案例）">
                    <input
                      type="number"
                      min="1"
                      max="8"
                      value={count}
                      onChange={(e) => setCount(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                    />
                  </Field>
                </div>
                <Field label="题型">
                  <select value={kind} onChange={(e) => setKind(e.target.value)}>
                    <option>综合分析</option>
                    <option>方案比较</option>
                    <option>架构设计</option>
                    <option>概念解释与应用</option>
                  </select>
                </Field>
                <Field label="案例背景">
                  <input
                    value={scenario}
                    maxLength={500}
                    onChange={(e) => setScenario(e.target.value)}
                    placeholder="使用公开、脱敏或虚构背景"
                  />
                </Field>
                <Field label="自定义命题要求">
                  <textarea
                    rows={4}
                    maxLength={5000}
                    value={request}
                    onChange={(e) => setRequest(e.target.value)}
                    placeholder="例如：侧重质量属性权衡，包含消息一致性分析"
                  />
                </Field>
                <div className="checkbox-row">
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={includeReference}
                      onChange={(e) => setIncludeReference(e.target.checked)}
                    />
                    附参考答案（默认隐藏）
                  </label>
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={includeRubric}
                      onChange={(e) => setIncludeRubric(e.target.checked)}
                    />
                    附模拟评分细则
                  </label>
                </div>
                <GenerateButton onClick={() => void generate()}>
                  {s.demo ? '加载演示案例' : s.caseData ? '重新生成 / 变式命题' : '生成模拟案例'}
                </GenerateButton>
              </fieldset>
            </Panel>
          ) : (
            <Panel
              title={mode === 'grade' ? '题目与自主作答' : '原始题目'}
              aside={
                <Button kind="ghost" disabled={s.busy} onClick={manual}>
                  手动录入
                </Button>
              }
            >
              {!s.caseData ? (
                <Empty title="先准备一道题">填入原创示例、手动录入题目，或返回模拟命题。</Empty>
              ) : (
                <>
                  <div className="action-row">
                    <Button kind="secondary" disabled={s.busy} onClick={() => setEditing(!editing)}>
                      {editing ? '结束编辑' : '编辑题面'}
                    </Button>
                    <label className="button secondary file-button">
                      <Upload size={15} />
                      导入 TXT / MD
                      <input
                        type="file"
                        disabled={s.busy}
                        accept=".txt,.md"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const text = await readTextFile(file, ['txt', 'md']);
                            if (
                              confirmReplace(
                                !!s.caseData?.background,
                                '导入内容将替换背景，请随后拆分题干与分值，是否继续？',
                              )
                            ) {
                              update({ ...s.caseData!, background: text });
                              setEditing(true);
                            }
                          } catch (error) {
                            s.setError((error as Error).message);
                          }
                        }}
                      />
                    </label>
                  </div>
                  {editing ? (
                    <fieldset disabled={s.busy}>
                      <Field label="案例标题">
                        <input
                          maxLength={300}
                          value={s.caseData.title}
                          onChange={(e) => update({ ...s.caseData!, title: e.target.value })}
                        />
                      </Field>
                      <Field label="案例背景 / 导入的原始题面">
                        <textarea
                          rows={7}
                          maxLength={30000}
                          value={s.caseData.background}
                          onChange={(e) => update({ ...s.caseData!, background: e.target.value })}
                        />
                      </Field>
                      <Field label="系统需求（每行一项）">
                        <textarea
                          rows={3}
                          value={s.caseData.requirements.join('\n')}
                          onChange={(e) =>
                            update({
                              ...s.caseData!,
                              requirements: e.target.value.split('\n').filter(Boolean),
                            })
                          }
                        />
                      </Field>
                      <Field label="已知条件（每行一项）">
                        <textarea
                          rows={3}
                          value={s.caseData.conditions.join('\n')}
                          onChange={(e) =>
                            update({ ...s.caseData!, conditions: e.target.value.split('\n').filter(Boolean) })
                          }
                        />
                      </Field>
                      {s.caseData.questions.map((q, i) => (
                        <div className="question-editor" key={q.id}>
                          <Field label={`问题 ${q.id} 题干`}>
                            <textarea
                              rows={3}
                              maxLength={6000}
                              value={q.prompt}
                              onChange={(e) =>
                                update({
                                  ...s.caseData!,
                                  questions: s.caseData!.questions.map((v, n) =>
                                    n === i ? { ...v, prompt: e.target.value } : v,
                                  ),
                                })
                              }
                            />
                          </Field>
                          <Field label={`问题 ${q.id} 满分`}>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              value={q.maxScore}
                              onChange={(e) =>
                                update({
                                  ...s.caseData!,
                                  questions: s.caseData!.questions.map((v, n) =>
                                    n === i ? { ...v, maxScore: Number(e.target.value) } : v,
                                  ),
                                })
                              }
                            />
                          </Field>
                          <Field label={`问题 ${q.id} 已有参考答案（可选）`}>
                            <textarea
                              rows={2}
                              value={q.reference === '待生成' ? '' : q.reference}
                              onChange={(e) =>
                                update({
                                  ...s.caseData!,
                                  questions: s.caseData!.questions.map((v, n) =>
                                    n === i ? { ...v, reference: e.target.value || '待生成' } : v,
                                  ),
                                })
                              }
                            />
                          </Field>
                          {s.caseData!.questions.length > 1 && (
                            <Button
                              kind="ghost"
                              onClick={() => {
                                if (confirmReplace(true, '删除该小题及对应作答？')) {
                                  update({
                                    ...s.caseData!,
                                    questions: s.caseData!.questions.filter((v) => v.id !== q.id),
                                  });
                                  s.setAnswers(
                                    Object.fromEntries(
                                      Object.entries(s.answers).filter(([id]) => id !== q.id),
                                    ),
                                  );
                                }
                              }}
                            >
                              <Trash2 size={14} />
                              删除小题
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        kind="secondary"
                        disabled={s.caseData.questions.length >= 8}
                        onClick={() =>
                          update({
                            ...s.caseData!,
                            questions: [
                              ...s.caseData!.questions,
                              {
                                id: String(
                                  Math.max(...s.caseData!.questions.map((v) => Number(v.id) || 0)) + 1,
                                ),
                                prompt: '',
                                maxScore: 5,
                                knowledge: [],
                                reference: '待生成',
                                rubric: [],
                                explanation: '待生成',
                              },
                            ],
                          })
                        }
                      >
                        <Plus size={15} />
                        增加小题
                      </Button>
                    </fieldset>
                  ) : (
                    <>
                      <h3>{s.caseData.title}</h3>
                      <p className="case-background">{s.caseData.background}</p>
                      <details open>
                        <summary>系统需求与已知条件</summary>
                        <ul>
                          {[...s.caseData.requirements, ...s.caseData.conditions].map((value, index) => (
                            <li key={index}>{value}</li>
                          ))}
                        </ul>
                      </details>
                    </>
                  )}
                  <fieldset disabled={s.busy}>
                    {mode === 'grade' && (
                      <>
                        <div className="action-row">
                          <Button
                            kind="ghost"
                            disabled={s.caseData.title !== demoCase.title}
                            onClick={() => {
                              if (
                                confirmReplace(
                                  Object.values(s.answers).some(Boolean),
                                  '示例将替换当前作答，是否继续？',
                                )
                              ) {
                                s.setAnswers({ ...demoAnswers });
                                s.setCaseEvaluation(undefined);
                              }
                            }}
                          >
                            填入示例作答
                          </Button>
                          <Button
                            kind="ghost"
                            onClick={() => {
                              if (confirmReplace(Object.values(s.answers).some(Boolean), '清空当前作答？')) {
                                s.setAnswers({});
                                s.setCaseEvaluation(undefined);
                              }
                            }}
                          >
                            清空作答
                          </Button>
                        </div>
                        {s.caseData.questions.map((q) => (
                          <div className="answer-block" key={q.id}>
                            <div className="question-title">
                              <strong>问题 {q.id}</strong>
                              <span className="tag">{q.maxScore}分</span>
                            </div>
                            <Markdown text={q.prompt} />
                            <Field
                              label={`问题 ${q.id} 作答`}
                              hint={`${countWords(s.answers[q.id] || '')} 字 / 词`}
                            >
                              <textarea
                                rows={5}
                                maxLength={10000}
                                value={s.answers[q.id] || ''}
                                onChange={(e) => {
                                  s.setAnswers({ ...s.answers, [q.id]: e.target.value });
                                  s.setCaseEvaluation(undefined);
                                }}
                                placeholder="先独立作答，再提交模拟批改"
                              />
                            </Field>
                          </div>
                        ))}
                      </>
                    )}
                    <Field label="已有评分标准 / 补充要求（可选）">
                      <textarea
                        rows={3}
                        maxLength={5000}
                        value={standard}
                        onChange={(e) => {
                          setStandard(e.target.value);
                          s.setCaseEvaluation(undefined);
                        }}
                        placeholder="没有官方细则时，将使用 AI 模拟评价，不冒充官方评分"
                      />
                    </Field>
                    <GenerateButton onClick={() => void (mode === 'grade' ? evaluate() : reference())}>
                      {s.demo
                        ? mode === 'grade'
                          ? '加载演示批改'
                          : '加载演示参考答案'
                        : mode === 'grade'
                          ? '提交智能批改'
                          : '生成参考答案'}
                    </GenerateButton>
                  </fieldset>
                </>
              )}
            </Panel>
          )}
        </div>
        <Panel
          title={mode === 'grade' ? '逐题评价' : mode === 'reference' ? '参考答案与解析' : '训练题目'}
          aside={
            s.caseData && mode !== 'grade' ? (
              <ExportTools
                text={caseMarkdown(s.caseData, mode === 'reference')}
                name={mode === 'reference' ? '案例参考答案' : '案例题目'}
              />
            ) : undefined
          }
        >
          {mode === 'grade' ? (
            s.caseEvaluation ? (
              <CaseResult value={s.caseEvaluation} />
            ) : (
              <Empty title="反馈，从一次作答开始">
                完成左侧作答，获取得分点、失分点、技术解释与修改建议。
              </Empty>
            )
          ) : !s.caseData ? (
            <Empty title="你的下一道案例，准备就绪">选择内置真题开始练习，或围绕知识点生成模拟题。</Empty>
          ) : (
            <>
              <span className="tag">{s.caseSource}</span>
              <h3>{s.caseData.title}</h3>
              <p className="case-background">{s.caseData.background}</p>
              <h4>系统需求</h4>
              <ul>
                {s.caseData.requirements.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
              <h4>已知条件</h4>
              <ul>
                {s.caseData.conditions.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
              {s.caseData.questions.map((q) => (
                <div className="question-card" key={q.id}>
                  <div className="question-title">
                    <strong>问题 {q.id}</strong>
                    <span>{q.maxScore}分</span>
                  </div>
                  <Markdown text={q.prompt} />
                  <div className="mini-tags">
                    {q.knowledge.map((v) => (
                      <span key={v}>{v}</span>
                    ))}
                  </div>
                  <details open={mode === 'reference'}>
                    <summary>
                      {mode === 'reference'
                        ? '参考答案 · 模拟评分细则 · 解析'
                        : '查看参考答案（建议作答后展开）'}
                    </summary>
                    <Markdown text={q.reference} />
                    <h4>模拟评分细则</h4>
                    <ul>
                      {q.rubric.map((v, i) => (
                        <li key={i}>{v}</li>
                      ))}
                    </ul>
                    <Markdown text={q.explanation} />
                  </details>
                </div>
              ))}
              {mode === 'generate' && (
                <Button kind="secondary" disabled={s.busy} onClick={() => setParams({ tab: 'grade' })}>
                  开始自主作答 <ArrowRight size={15} />
                </Button>
              )}
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
