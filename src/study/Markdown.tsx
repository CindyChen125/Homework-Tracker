import SafeMarkdown from '../components/SafeMarkdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import type { Practice } from './types'

export function Markdown({ children }: { children: string }) {
  return (
    <SafeMarkdown className="study-markdown" remarkPlugins={[remarkMath]}
      rehypePlugins={[[rehypeKatex, { trust: false, maxExpand: 100, maxSize: 12 }]]}>
      {children}
    </SafeMarkdown>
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
