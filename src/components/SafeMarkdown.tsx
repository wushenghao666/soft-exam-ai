import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
export default function SafeMarkdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      urlTransform={(url) => {
        const safe = defaultUrlTransform(url);
        return /^https?:\/\//i.test(safe) ? safe : '';
      }}
      components={{
        a: ({ href, children }) =>
          href ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ) : (
            <span>{children}</span>
          ),
        img: () => <span className="muted">[外部图片已禁用]</span>,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
