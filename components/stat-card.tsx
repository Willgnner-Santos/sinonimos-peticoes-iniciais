import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  helper,
  tone = 'default',
}: {
  label: string
  value: string | number
  helper?: string
  tone?: 'default' | 'success' | 'warning'
}) {
  return (
    <div
      className={cn(
        'surface rounded-[24px] p-5',
        tone === 'success' && 'ring-1 ring-emerald-400/20',
        tone === 'warning' && 'ring-1 ring-amber-300/20',
      )}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
      {helper ? <p className="mt-3 text-sm text-slate-300">{helper}</p> : null}
    </div>
  )
}
