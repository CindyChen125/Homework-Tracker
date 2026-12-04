import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import SafeMarkdown from './SafeMarkdown'

export default function NoticeMarkdown({ children }: { children: string }) {
  return <SafeMarkdown className="weekly-notice-markdown" remarkPlugins={[remarkGfm, remarkBreaks]}>{children}</SafeMarkdown>
}
