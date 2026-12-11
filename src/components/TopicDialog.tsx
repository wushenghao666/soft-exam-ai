import { useEffect, useRef, type ReactNode } from 'react';
import { X, Sparkles, FilePenLine, BookOpen } from 'lucide-react';
import { Button } from './ui';
import { useSession } from '../stores/Session';
import { MessageBar } from './MessageBar';

export type TopicSource = 'ai' | 'manual' | 'preset';
const sources = [
  { value: 'ai', label: 'AI出题', detail: '按知识点定制训练', icon: Sparkles },
  { value: 'manual', label: '自主输入题目', detail: '粘贴或导入已有题目', icon: FilePenLine },
  { value: 'preset', label: '预置真题', detail: '选择题目直接练习', icon: BookOpen },
] as const;

export function TopicDialog({
  title,
  source,
  onSource,
  onClose,
  onConfirm,
  children,
}: {
  title: string;
  source: TopicSource;
  onSource: (source: TopicSource) => void;
  onClose: () => void;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { busy, error, stage, cancel, registerDialog } = useSession();
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const unregister = registerDialog();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      unregister();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [registerDialog]);
  return (
    <dialog
      ref={ref}
      className="topic-dialog"
      aria-labelledby="topic-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <MessageBar inDialog />
      <div className="dialog-heading">
        <div>
          <span className="eyebrow">START YOUR PRACTICE</span>
          <h2 id="topic-dialog-title">{title}</h2>
          <p>选择题目来源，确认后开始作答。</p>
        </div>
        <Button kind="ghost" aria-label="关闭选题" disabled={busy} onClick={onClose}>
          <X size={20} />
        </Button>
      </div>
      <fieldset className="source-options" disabled={busy}>
        <legend className="sr-only">题目来源</legend>
        {sources.map(({ value, label, detail, icon: Icon }) => (
          <label key={value} className={source === value ? 'selected' : ''}>
            <input
              type="radio"
              name="topic-source"
              value={value}
              checked={source === value}
              onChange={() => onSource(value)}
            />
            <Icon size={20} />
            <span>
              <strong>{label}</strong>
              <small>{detail}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="dialog-content">
        <fieldset disabled={busy}>{children}</fieldset>
        {error && <p className="error">{error}</p>}
        {busy && (
          <p role="status" className="muted">
            {stage || '正在准备题目…'}
          </p>
        )}
      </div>
      <div className="dialog-footer">
        <span className="muted">系统架构设计师 · 专注一题，逐步提升</span>
        <Button onClick={busy ? cancel : onConfirm}>{busy ? '停止生成' : '确认题目'}</Button>
      </div>
    </dialog>
  );
}
