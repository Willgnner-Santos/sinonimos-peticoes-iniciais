import { cn } from '@/lib/utils'

type Mode = 'source' | 'target'

export function HighlightedText({
  value,
  mode,
  className,
}: {
  value: string | null | undefined
  mode: Mode
  className?: string
}) {
  const content = String(value || '')
  if (!content.trim()) {
    return <div className={cn('code-block', className)}>-</div>
  }

  const html = toHighlightedHtml(content, mode)

  return (
    <div
      className={cn('code-block rich-highlight', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function toHighlightedHtml(text: string, mode: Mode) {
  const escaped = escapeHtml(text)
  if (mode === 'source') {
    return escaped
      .replace(/\[\[(.*?)\]\]/g, '<mark class="hl-source">$1</mark>')
      .replace(/&lt;&lt;(.*?)&gt;&gt;/g, '<mark class="hl-target">$1</mark>')
  }

  return escaped
    .replace(/&lt;&lt;(.*?)&gt;&gt;/g, '<mark class="hl-target pulse-soft">$1</mark>')
    .replace(/\[\[(.*?)\]\]/g, '<mark class="hl-source">$1</mark>')
}
