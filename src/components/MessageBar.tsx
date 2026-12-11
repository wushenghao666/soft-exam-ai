import { useEffect, useRef } from 'react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { useSession } from '../stores/Session';

/** Popover 与选题 dialog 同处顶层，消息在弹窗内操作时也可见。 */
export function MessageBar({ inDialog = false }: { inDialog?: boolean }) {
  const { message, dismissMessage, modalCount } = useSession();
  const ref = useRef<HTMLDivElement>(null);
  const visible = inDialog || modalCount === 0;
  useEffect(() => {
    if (!message || !visible) return;
    const element = ref.current;
    element?.hidePopover?.();
    element?.showPopover?.();
    if (message.tone === 'error') return;
    const timer = window.setTimeout(dismissMessage, 5000);
    return () => window.clearTimeout(timer);
    // 每条新消息独立计时，输入字段变化保持当前消息。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message?.id, visible]);
  if (!message || !visible) return null;
  return (
    <div
      ref={ref}
      popover={typeof HTMLElement.prototype.showPopover === 'function' ? 'manual' : undefined}
      className={`message-bar ${message.tone}`}
    >
      {message.tone === 'error' ? <CircleAlert size={20} /> : <CheckCircle2 size={20} />}
      <span role={message.tone === 'error' ? 'alert' : 'status'}>{message.text}</span>
      <button type="button" aria-label="关闭消息" onClick={dismissMessage}>
        <X size={18} />
      </button>
    </div>
  );
}
