import {
  useState,
  useId,
  Children,
  cloneElement,
  isValidElement,
  lazy,
  Suspense,
  type ReactNode,
  type ButtonHTMLAttributes,
} from 'react';
import { Check, Copy, Download, LoaderCircle, Sparkles, ShieldCheck, FileText } from 'lucide-react';
import { download } from '../utils/text';
import { useSession } from '../stores/Session';
const SafeMarkdown = lazy(() => import('./SafeMarkdown'));

export function Button({
  children,
  kind = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'ghost' }) {
  return (
    <button type="button" {...props} className={`button ${kind} ${props.className || ''}`}>
      {children}
    </button>
  );
}
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  const id = useId();
  const connectLabel = (node: ReactNode): ReactNode => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(node)) return node;
    if (typeof node.type === 'string' && ['input', 'textarea', 'select'].includes(node.type))
      return cloneElement(node, { id });
    return node.props.children
      ? cloneElement(node, {}, Children.map(node.props.children, connectLabel))
      : node;
  };
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {Children.map(children, connectLabel)}
      {hint && <small>{hint}</small>}
    </div>
  );
}
export function Notice({ children, tone = 'safe' }: { children: ReactNode; tone?: 'safe' | 'warn' }) {
  return (
    <div className={`notice ${tone}`}>
      <ShieldCheck size={17} />
      <div>{children}</div>
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function Panel({
  title,
  children,
  aside,
  className = '',
}: {
  title: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <FileText size={27} />
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Markdown({ text }: { text: string }) {
  return (
    <div className="markdown">
      <Suspense fallback={<p role="status">正在排版内容…</p>}>
        <SafeMarkdown text={text} />
      </Suspense>
    </div>
  );
}
export function ExportTools({ text, name = '学习结果' }: { text: string; name?: string }) {
  const [copied, setCopied] = useState(false);
  const { setError } = useSession();
  return (
    <div className="export-tools">
      <Button
        kind="ghost"
        aria-label="复制结果"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            setError('请使用导出功能保存结果');
          }
        }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? '已复制' : '复制'}
      </Button>
      <Button kind="ghost" aria-label="导出结果" onClick={() => download(`${name}.md`, text)}>
        <Download size={15} />
        导出
      </Button>
    </div>
  );
}
export function GenerateButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { busy } = useSession();
  return (
    <Button {...props} disabled={busy || props.disabled}>
      {busy ? <LoaderCircle size={16} className="spin" /> : <Sparkles size={16} />} {children}
    </Button>
  );
}
export function ResultProgress() {
  const { busy, stage, stream, usage, error, cancel } = useSession();
  if (!busy && !error && !stage) return null;
  return (
    <div className="job-state">
      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      <div className="job-line">
        <span>
          {busy && <LoaderCircle size={15} className="spin" />}
          {stage}
        </span>
        {busy && (
          <Button kind="secondary" onClick={cancel}>
            停止生成
          </Button>
        )}
        {!busy && usage && (
          <small>
            Token：输入 {usage.prompt_tokens ?? '未返回'} · 输出 {usage.completion_tokens ?? '未返回'} · 总计{' '}
            {usage.total_tokens ?? '未返回'}
          </small>
        )}
      </div>
      {busy && stream && (
        <details>
          <summary>查看实时文本（校验前）</summary>
          <pre>{stream.slice(-12_000)}</pre>
        </details>
      )}
    </div>
  );
}
export function BulletList({ title, items, tone = '' }: { title: string; items: string[]; tone?: string }) {
  return (
    <div className={`point-list ${tone}`}>
      <h4>{title}</h4>
      {items.length ? (
        <ul>
          {items.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ul>
      ) : (
        <p className="muted">—</p>
      )}
    </div>
  );
}
export function confirmReplace(hasContent: boolean, message = '此操作将替换当前内容，是否继续？') {
  return !hasContent || window.confirm(message);
}
