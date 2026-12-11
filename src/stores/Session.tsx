import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import {
  emptyTemplate,
  type Case,
  type CaseEvaluation,
  type EssayTopic,
  type EssayEvaluation,
  type EssayDraft,
  type ProjectTemplate,
  type TemplateCheck,
  type Task,
  type TaskOutput,
} from '../schemas';
import { defaultConfig, type AIConfig } from '../services/ai/config';
import { runTask } from '../services/ai/run';
import { streamChat, type Usage } from '../services/ai/client';
import { redact } from '../utils/text';
import type { CaseEntry, EssayEntry } from '../schemas/bank';

function useSessionState() {
  const [demo, updateDemo] = useState(true);
  const [dark, setDark] = useState(false);
  const [config, setConfig] = useState<AIConfig>(defaultConfig);
  const [caseData, setCaseData] = useState<Case>();
  const [caseSource, setCaseSource] = useState('自主输入题目');
  const [caseReferences, setCaseReferences] = useState<Record<string, Case['questions'][number]>>({});
  const [caseBank, setCaseBank] = useState<CaseEntry[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [caseEvaluation, setCaseEvaluation] = useState<CaseEvaluation>();
  const [topic, setTopic] = useState<EssayTopic>();
  const [topicSource, setTopicSource] = useState('自主输入题目');
  const [essayBank, setEssayBank] = useState<EssayEntry[]>([]);
  const [body, setBody] = useState('');
  const [abstract, setAbstract] = useState('');
  const [essayEvaluation, setEssayEvaluation] = useState<EssayEvaluation>();
  const [draft, setDraft] = useState<EssayDraft>();
  const [template, setTemplate] = useState<ProjectTemplate>(emptyTemplate);
  const [templateCheck, setTemplateCheck] = useState<TemplateCheck>();
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [stream, setStream] = useState('');
  const [error, setError] = useState('');
  const [usage, setUsage] = useState<Usage>();
  const [connection, setConnection] = useState('');
  const controller = useRef<AbortController | null>(null);
  const inFlight = useRef(false);
  const begin = () => {
    if (inFlight.current) return undefined;
    inFlight.current = true;
    const next = new AbortController();
    controller.current = next;
    setBusy(true);
    setError('');
    setUsage(undefined);
    setStream('');
    return next;
  };
  const finish = () => {
    inFlight.current = false;
    setBusy(false);
    controller.current = null;
  };
  const execute = async <T extends Task>(task: T, input: unknown): Promise<TaskOutput<T> | undefined> => {
    const next = begin();
    if (!next) return undefined;
    try {
      const result = await runTask(task, input, config, demo, next.signal, (text, nextStage) => {
        setStream(text);
        setStage(nextStage);
      });
      setUsage(result.usage);
      setStage(
        result.repaired ? '生成完成 · 已进行一次格式修复' : demo ? '本地演示加载完成' : '在线生成完成',
      );
      return result.data;
    } catch (e) {
      setError(redact(e instanceof Error ? e.message : '生成失败，请检查配置', config.apiKey));
      setStage('操作未完成');
      return undefined;
    } finally {
      finish();
    }
  };
  const testConnection = async () => {
    const next = begin();
    if (!next) return;
    setConnection('');
    try {
      if (demo) {
        setStage('本地演示检查完成');
        setConnection('本地演示已就绪');
        return;
      }
      setStage('正在测试真实接口（会消耗少量 Token）');
      const result = await streamChat(
        { ...config, maxTokens: 256 },
        [{ role: 'user', content: 'Reply with OK.' }],
        next.signal,
        setStream,
      );
      setUsage(result.usage);
      setConnection(result.text.trim() ? `真实接口已响应 · ${config.model}` : '接口无有效正文');
      setStage('连接测试完成');
    } catch (e) {
      setError(e instanceof Error ? redact(e.message, config.apiKey) : '连接失败');
      setConnection('真实连接测试失败');
    } finally {
      finish();
    }
  };
  const cancel = () => controller.current?.abort();
  const updateConfig = (next: AIConfig) => {
    setConfig(next);
    setConnection('');
  };
  const setDemo = (next: boolean) => {
    if (next === demo || inFlight.current) return;
    if (
      (caseEvaluation || essayEvaluation || draft || templateCheck) &&
      !window.confirm('切换模式会清除 AI 结果，保留题目、作答和模板。请先导出需要的结果，是否继续？')
    )
      return;
    updateDemo(next);
    setCaseEvaluation(undefined);
    setCaseReferences({});
    setEssayEvaluation(undefined);
    setDraft(undefined);
    setTemplateCheck(undefined);
    setStream('');
    setStage('');
    setError('');
    setUsage(undefined);
    setConnection('');
  };
  return {
    demo,
    setDemo,
    dark,
    setDark,
    config,
    setConfig: updateConfig,
    caseData,
    setCaseData,
    caseSource,
    setCaseSource,
    caseBank,
    setCaseBank,
    answers,
    setAnswers,
    caseEvaluation,
    setCaseEvaluation,
    caseReferences,
    setCaseReferences,
    topic,
    setTopic,
    topicSource,
    setTopicSource,
    essayBank,
    setEssayBank,
    body,
    setBody,
    abstract,
    setAbstract,
    essayEvaluation,
    setEssayEvaluation,
    draft,
    setDraft,
    template,
    setTemplate,
    templateCheck,
    setTemplateCheck,
    busy,
    stage,
    stream,
    error,
    setError,
    usage,
    connection,
    execute,
    cancel,
    testConnection,
  };
}
type SessionState = ReturnType<typeof useSessionState>;
const SessionContext = createContext<SessionState | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const state = useSessionState();
  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}
export function useSession() {
  const state = useContext(SessionContext);
  if (!state) throw new Error('SessionProvider 缺失');
  return state;
}
