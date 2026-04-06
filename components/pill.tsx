import { cn } from '@/lib/utils'

export function Pill({ value, tone = 'default' }: { value: string | null | undefined; tone?: 'default' | 'success' | 'warning' | 'danger' }) {
  return (
    <span
      className={cn(
        'badge',
        tone === 'default' && 'bg-white/6 text-slate-200',
        tone === 'success' && 'bg-emerald-400/12 text-emerald-200',
        tone === 'warning' && 'bg-amber-300/12 text-amber-100',
        tone === 'danger' && 'bg-rose-400/12 text-rose-200',
      )}
    >
      {value || '-'}
    </span>
  )
}
