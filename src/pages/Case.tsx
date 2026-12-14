import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useSession } from '../stores/Session';
import { caseSchema, type Case as CaseType, type CaseEvaluation } from '../schemas';
import { demoCase, demoAnswers } from '../fixtures/demo';
import { suppliedCases } from '../fixtures/pastQuestions';
import { knowledgeAreas } from '../constants/knowledge';
import {
  PageHeading,
  Panel,
  Field,
  Button,
  GenerateButton,
  Empty,
  ExportTools,
  Markdown,
  confirmReplace,
} from '../components/ui';
import { TopicDialog, type TopicSource } from '../components/TopicDialog';
import { ManualInput, type InputMethod } from '../components/ManualInput';
import { PresetPicker } from '../components/PresetPicker';
import { CaseResult } from '../components/Results';
import { caseMarkdown } from '../utils/format';
import { countWords } from '../utils/text';
import { parseCaseText } from '../utils/questionInput';

const blankCase = (): CaseType => ({
  title: '',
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
export function CasePage() {
  const s = useSession();
  const [choosing, setChoosing] = useState(!s.caseData);
  const [source, setSource] = useState<TopicSource>('ai');
  const [selected, setSelected] = useState('builtin:air-quality');
  const [manual, setManual] = useState<CaseType>(blankCase);
  const [inputMethod, setInputMethod] = useState<InputMethod>('structured');
  const [fullText, setFullText] = useState('');
  const [defaultScore, setDefaultScore] = useState(10);
  const [subject, setSubject] = useState('软考');
  const [areas, setAreas] = useState(['软件架构设计', '质量属性']);
  const [difficulty, setDifficulty] = useState('中等');
  const [scenario, setScenario] = useState('社区便民服务平台（模拟）');
  const [count, setCount] = useState(3);
  const [kind, setKind] = useState('综合分析');
  const [request, setRequest] = useState('');
  const [index, setIndex] = useState(0);
  const [standard, setStandard] = useState('');
  const current = s.caseData?.questions[index];
  const replaceCase = (value: CaseType, origin: string) => {
    s.setCaseData(value);
    s.setCaseSource(origin);
    s.setAnswers({});
    s.setCaseEvaluation(undefined);
    s.setCaseReferences({});
    setIndex(0);
    setStandard('');
    setChoosing(false);
    s.setError('');
    s.notify('题目已确认，可以开始逐题作答');
  };
  const openChooser = () => {
    if (!confirmReplace(!!s.caseData, '更换题目会清空本次作答和结果，是否继续？')) return;
    s.setError('');
    setChoosing(true);
  };
  const confirm = async () => {
    if (source === 'preset') {
      const entry = selected.startsWith('builtin:')
        ? suppliedCases.find((e) => e.id === selected.slice(8))
        : s.caseBank.find((e) => e.id === selected);
      if (entry) replaceCase(structuredClone(entry.question), entry.source);
    } else if (source === 'manual') {
      let value = manual;
      try {
        if (inputMethod === 'text') value = parseCaseText(fullText, defaultScore);
      } catch (error) {
        s.setError((error as Error).message);
        return;
      }
      const result = caseSchema.safeParse(value);
      if (!result.success) {
        s.setError('请填写标题、背景和各小题题干，分值合计须在 100 分以内，使用独立题号。');
        return;
      }
      replaceCase(result.data, '自主输入题目');
    } else {
      if (!areas.length) {
        s.setError('请至少选择一个知识点');
        return;
      }
      const value = await s.execute('case-generate', {
        subject: subject.trim() || '软考',
        knowledge: areas,
        difficulty,
        scenario,
        questionCount: count,
        type: kind,
        totalScore: 25,
        includeReference: true,
        includeRubric: true,
        request,
      });
      if (value) replaceCase(value, s.demo ? '原创模拟 · 本地演示' : 'AI 模拟命题');
    }
  };
  const invalidateCurrent = () => {
    if (!current || !s.caseEvaluation) return;
    const items = s.caseEvaluation.items.filter((v) => v.id !== current.id);
    s.setCaseEvaluation(
      items.length
        ? {
            ...s.caseEvaluation,
            items,
            total: items.reduce((n, v) => n + v.score, 0),
            maxTotal: items.reduce((n, v) => n + v.maxScore, 0),
          }
        : undefined,
    );
  };
  const currentCase = (): CaseType | undefined =>
    s.caseData && current ? { ...s.caseData, questions: [current] } : undefined;
  const evaluate = async () => {
    const value = currentCase();
    if (!value || !current) return;
    if (!s.answers[current.id]?.trim()) {
      s.setError('请填写当前小题答案');
      return;
    }
    if (
      s.demo &&
      (s.caseData?.title !== demoCase.title || s.answers[current.id] !== demoAnswers[current.id])
    ) {
      s.setError('请在模型配置中切换真实模型，批改当前作答。');
      return;
    }
    const result = await s.execute('case-evaluate', {
      case: value,
      answers: { [current.id]: s.answers[current.id] },
      standard,
    });
    if (result) {
      const items = [...(s.caseEvaluation?.items.filter((v) => v.id !== current.id) || []), ...result.items];
      s.setCaseEvaluation({
        ...result,
        items,
        total: items.reduce((n, v) => n + v.score, 0),
        maxTotal: items.reduce((n, v) => n + v.maxScore, 0),
      });
    }
  };
  const reference = async () => {
    const value = currentCase();
    if (!value || !current) return;
    if (s.demo) {
      if (current.reference === '待生成') {
        s.setError('请切换真实模型，生成当前小题参考答案。');
        return;
      }
      s.setCaseReferences({ ...s.caseReferences, [current.id]: current });
      s.notify('当前小题参考答案已加载');
      return;
    }
    const result = await s.execute('case-reference', { case: value, standard });
    if (result) s.setCaseReferences({ ...s.caseReferences, [current.id]: result.questions[0] });
  };
  const item = s.caseEvaluation?.items.find((v) => v.id === current?.id);
  const evaluation: CaseEvaluation | undefined =
    item && s.caseEvaluation
      ? {
          ...s.caseEvaluation,
          items: [item],
          total: item.score,
          maxTotal: item.maxScore,
          summary: item.explanation,
          studyAdvice: item.suggestions,
        }
      : undefined;
  const ref = current && s.caseReferences[current.id];
  return (
    <div className="practice-page">
      <PageHeading eyebrow="CASE STUDY" title="案例分析训练" description="读题、作答、逐题反馈。">
        {s.caseData && (
          <Button kind="secondary" disabled={s.busy} onClick={openChooser}>
            更换题目
          </Button>
        )}
      </PageHeading>
      {choosing && (
        <TopicDialog
          title="开始案例练习"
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
                <Field label="小题数量">
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={count}
                    onChange={(e) => setCount(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                  />
                </Field>
                <Field label="题型">
                  <select value={kind} onChange={(e) => setKind(e.target.value)}>
                    <option>综合分析</option>
                    <option>方案比较</option>
                    <option>架构设计</option>
                    <option>概念解释与应用</option>
                  </select>
                </Field>
                <Field label="案例背景">
                  <input maxLength={500} value={scenario} onChange={(e) => setScenario(e.target.value)} />
                </Field>
              </div>
              <Field label="自定义命题要求">
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                />
              </Field>
              {s.demo && <p className="mode-caption">本地演示将加载一套原创模拟案例。</p>}
            </>
          ) : source === 'preset' ? (
            <PresetPicker kind="case" selected={selected} onSelect={setSelected} />
          ) : (
            <ManualInput
              kind="case"
              method={inputMethod}
              onMethod={setInputMethod}
              text={fullText}
              onText={setFullText}
              score={defaultScore}
              onScore={setDefaultScore}
              onImportStructured={(background) => {
                if (!confirmReplace(!!manual.background.trim(), '导入将替换案例背景，是否继续？'))
                  return false;
                setManual({ ...manual, background });
                return true;
              }}
            >
              <Field label="案例标题">
                <input
                  maxLength={500}
                  value={manual.title}
                  onChange={(e) => setManual({ ...manual, title: e.target.value })}
                />
              </Field>
              <Field label="案例背景">
                <textarea
                  rows={6}
                  maxLength={40000}
                  value={manual.background}
                  onChange={(e) => setManual({ ...manual, background: e.target.value })}
                />
              </Field>
              <Field label="系统需求（每行一项）">
                <textarea
                  rows={3}
                  maxLength={20000}
                  value={manual.requirements.join('\n')}
                  onChange={(e) =>
                    setManual({ ...manual, requirements: e.target.value.split('\n').filter(Boolean) })
                  }
                />
              </Field>
              <Field label="已知条件（每行一项）">
                <textarea
                  rows={2}
                  maxLength={10000}
                  value={manual.conditions.join('\n')}
                  onChange={(e) =>
                    setManual({ ...manual, conditions: e.target.value.split('\n').filter(Boolean) })
                  }
                />
              </Field>
              {manual.questions.map((q, i) => (
                <div className="manual-question" key={q.id}>
                  <Field label={`问题 ${i + 1} 题干`}>
                    <textarea
                      rows={3}
                      maxLength={15000}
                      value={q.prompt}
                      onChange={(e) =>
                        setManual({
                          ...manual,
                          questions: manual.questions.map((v, j) =>
                            j === i ? { ...v, prompt: e.target.value } : v,
                          ),
                        })
                      }
                    />
                  </Field>
                  <div className="form-grid">
                    <Field label={`问题 ${i + 1} 分值`}>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={q.maxScore}
                        onChange={(e) =>
                          setManual({
                            ...manual,
                            questions: manual.questions.map((v, j) =>
                              j === i ? { ...v, maxScore: Number(e.target.value) } : v,
                            ),
                          })
                        }
                      />
                    </Field>
                    <Field label={`问题 ${i + 1} 已有参考答案`}>
                      <textarea
                        rows={2}
                        maxLength={15000}
                        value={q.reference === '待生成' ? '' : q.reference}
                        onChange={(e) =>
                          setManual({
                            ...manual,
                            questions: manual.questions.map((v, j) =>
                              j === i ? { ...v, reference: e.target.value || '待生成' } : v,
                            ),
                          })
                        }
                      />
                    </Field>
                  </div>
                  <Button
                    kind="ghost"
                    aria-label={`删除问题 ${i + 1}`}
                    disabled={manual.questions.length === 1}
                    onClick={() =>
                      setManual({ ...manual, questions: manual.questions.filter((_, j) => j !== i) })
                    }
                  >
                    <Trash2 size={14} />
                    删除小题
                  </Button>
                </div>
              ))}
              <Button
                kind="secondary"
                disabled={manual.questions.length >= 8}
                onClick={() => {
                  const id = String(Math.max(...manual.questions.map((q) => Number(q.id))) + 1);
                  setManual({
                    ...manual,
                    questions: [...manual.questions, { ...blankCase().questions[0], id }],
                  });
                }}
              >
                <Plus size={15} />
                添加小题
              </Button>
            </ManualInput>
          )}
        </TopicDialog>
      )}
      {s.caseData && current ? (
        <div className="practice-column">
          <Panel
            title={s.caseData.title}
            className="case-background"
            aside={<span className="tag">{s.caseSource}</span>}
          >
            <Markdown text={s.caseData.background} />
            {s.caseData.requirements.length > 0 && (
              <>
                <h3>系统需求</h3>
                {s.caseData.requirements.map((v, i) => (
                  <p key={i}>{v}</p>
                ))}
              </>
            )}
            {s.caseData.conditions.length > 0 && (
              <>
                <h3>已知条件</h3>
                {s.caseData.conditions.map((v, i) => (
                  <p key={i}>{v}</p>
                ))}
              </>
            )}
            <ExportTools
              text={caseMarkdown({
                ...s.caseData,
                questions: s.caseData.questions.map((q) => ({
                  ...q,
                  reference: '',
                  rubric: [],
                  explanation: '',
                })),
              })}
              name="案例题目"
            />
          </Panel>
          <Panel
            title={`问题 ${index + 1}`}
            className="question-panel"
            aside={<span className="tag">{current.maxScore} 分</span>}
          >
            <div className="question-pager">
              <Button
                kind="secondary"
                aria-label="上一小题"
                disabled={s.busy || index === 0}
                onClick={() => {
                  s.setError('');
                  setIndex(index - 1);
                }}
              >
                <ChevronLeft size={18} />
                上一题
              </Button>
              <span>
                第 <strong>{index + 1}</strong> / {s.caseData.questions.length} 题
              </span>
              <Button
                kind="secondary"
                aria-label="下一小题"
                disabled={s.busy || index === s.caseData.questions.length - 1}
                onClick={() => {
                  s.setError('');
                  setIndex(index + 1);
                }}
              >
                下一题
                <ChevronRight size={18} />
              </Button>
            </div>
            <div className="question-text">
              <Markdown text={current.prompt} />
            </div>
            <fieldset disabled={s.busy}>
              <Field label={`问题 ${index + 1} 作答`}>
                <textarea
                  className="answer-editor"
                  rows={9}
                  maxLength={20000}
                  placeholder="在这里写下当前小题的答案…"
                  value={s.answers[current.id] || ''}
                  onChange={(e) => {
                    s.setAnswers({ ...s.answers, [current.id]: e.target.value });
                    invalidateCurrent();
                  }}
                />
              </Field>
              <div className="answer-meta">
                <span>{countWords(s.answers[current.id] || '')} 字 / 词</span>
                {s.demo && s.caseData.title === demoCase.title && (
                  <Button
                    kind="ghost"
                    onClick={() => {
                      if (confirmReplace(!!s.answers[current.id], '示例作答将替换当前答案，是否继续？')) {
                        s.setAnswers({ ...s.answers, [current.id]: demoAnswers[current.id] });
                        invalidateCurrent();
                        s.notify('当前小题示例作答已填入');
                      }
                    }}
                  >
                    使用示例作答
                  </Button>
                )}
              </div>
              <details className="optional-settings">
                <summary>评分标准与补充要求</summary>
                <Field label="评分标准与补充要求">
                  <textarea
                    rows={3}
                    maxLength={8000}
                    value={standard}
                    placeholder="可填写已有评分标准；默认使用 AI 模拟评价。"
                    onChange={(e) => {
                      setStandard(e.target.value);
                      s.setCaseEvaluation(undefined);
                      s.setCaseReferences({});
                    }}
                  />
                </Field>
              </details>
              <div className="practice-actions">
                <GenerateButton onClick={() => void evaluate()}>批改当前小题</GenerateButton>
                <Button kind="secondary" disabled={s.busy} onClick={() => void reference()}>
                  生成当前小题参考答案
                </Button>
              </div>
            </fieldset>
          </Panel>
          {evaluation && (
            <Panel title={`问题 ${index + 1} · 批改结果`}>
              <CaseResult value={evaluation} />
            </Panel>
          )}
          {ref && (
            <Panel title={`问题 ${index + 1} · 参考答案`}>
              <p className="mode-caption">{s.demo ? '预置参考答案' : 'AI 参考答案'}</p>
              <Markdown text={ref.reference} />
              <h3>评分要点</h3>
              <ul>
                {ref.rubric.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
              <h3>技术解析</h3>
              <Markdown text={ref.explanation} />
              <ExportTools
                text={`${ref.reference}\n\n${ref.rubric.join('\n')}\n\n${ref.explanation}`}
                name={`问题${index + 1}-参考答案`}
              />
            </Panel>
          )}
        </div>
      ) : (
        <Empty title="准备一次案例练习">
          选择题目来源，开始逐题作答。
          {!choosing && <Button onClick={() => setChoosing(true)}>选择题目</Button>}
        </Empty>
      )}
    </div>
  );
}
