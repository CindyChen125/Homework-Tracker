import ReactMarkdown, { type Options } from 'react-markdown'

type MarkdownPlugins = Pick<Options, 'remarkPlugins' | 'rehypePlugins'>

export default function SafeMarkdown({ children, className, ...plugins }: MarkdownPlugins & {
  children: string
  className: string
}) {
  return (
    <div className={className}>
      <ReactMarkdown
        {...plugins}
        skipHtml
        disallowedElements={['img']}
        urlTransform={url => /^https?:\/\//i.test(url) ? url : ''}
        components={{
          a: ({ href, children }) => href
            ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            : <span>{children}</span>,
          table: ({ children }) => <div className="markdown-table-scroll" role="region" aria-label="Markdown table" tabIndex={0}>
            <table>{children}</table>
          </div>,
        }}
      >{children}</ReactMarkdown>
    </div>
  )
}
