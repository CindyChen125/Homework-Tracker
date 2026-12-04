import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import type { Practice } from './types'

export function Markdown({ children }: { children: string }) {
  return (
    <div className="study-markdown">
      <ReactMarkdown
        skipHtml
        disallowedElements={['img']}
        urlTransform={url => /^https?:\/\//i.test(url) ? url : ''}
        remarkPlugins={[remarkMath]}
        rehypePlugins={[[rehypeKatex, { trust: false, maxExpand: 100, maxSize: 12 }]]}
        components={{
          a: ({ href, children }) => href
            ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            : <span>{children}</span>,
        }}
      >{children}</ReactMarkdown>
    </div>
  )
}

export function PracticeList({ questions }: { questions: Practice[] }) {
  return <div className="study-practice">
    {questions.map(([question, answer], index) => (
      <div key={index}>
        <Markdown>{question}</Markdown>
        <details>
          <summary>Answer</summary>
          <div className="study-answer"><Markdown>{answer}</Markdown></div>
        </details>
      </div>
    ))}
  </div>
}
