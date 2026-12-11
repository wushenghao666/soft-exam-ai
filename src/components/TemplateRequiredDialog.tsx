import { useEffect, useRef } from 'react';
import { FilePenLine, X } from 'lucide-react';
import { Button } from './ui';
import { useSession } from '../stores/Session';
import { MessageBar } from './MessageBar';

export function TemplateRequiredDialog({
  missing,
  onFill,
  onClose,
}: {
  missing: string[];
  onFill: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { registerDialog } = useSession();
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
      className="template-required-dialog"
      aria-labelledby="template-required-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <MessageBar inDialog />
      <div className="dialog-heading">
        <FilePenLine size={26} />
        <h2 id="template-required-title">先填写项目模板</h2>
        <Button kind="ghost" aria-label="关闭模板提示" onClick={onClose}>
          <X size={20} />
        </Button>
      </div>
      <p>模板写作以你的项目材料为基础。请先补充以下内容，再生成提纲或参考论文。</p>
      <ul>
        {missing.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <p className="muted">支持分组填写、JSON 导入和示例填充。</p>
      <Button onClick={onFill}>填写项目模板</Button>
    </dialog>
  );
}
