import { Pill } from '@/components/pill'

export function TermCluster({
  canonical,
  seed,
  variants,
  rejected,
  ambiguous,
}: {
  canonical?: string | null
  seed?: string | null
  variants?: string[]
  rejected?: string[]
  ambiguous?: string[]
}) {
  const approved = dedupe([canonical || '', seed || '', ...(variants || [])])
  const discarded = dedupe((rejected || []).filter((item) => !approved.includes(item)))
  const maybe = dedupe((ambiguous || []).filter((item) => !approved.includes(item) && !discarded.includes(item)))

  return (
    <div className="space-y-3 rounded-3xl border border-white/10 bg-black/20 p-4">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Grupo sugerido</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {approved.length === 0 ? <span className="text-sm text-slate-400">Sem termos.</span> : null}
          {approved.map((term, index) => (
            <Pill key={`${term}-${index}`} value={term} tone={term === canonical ? 'success' : 'default'} />
          ))}
        </div>
      </div>

      {maybe.length > 0 ? (
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Pode gerar dúvida</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {maybe.map((term, index) => (
              <Pill key={`${term}-${index}`} value={term} tone="warning" />
            ))}
          </div>
        </div>
      ) : null}

      {discarded.length > 0 ? (
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Melhor não agrupar</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {discarded.map((term, index) => (
              <Pill key={`${term}-${index}`} value={term} tone="danger" />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function dedupe(values: string[]) {
  return values.map((item) => item.trim()).filter(Boolean).filter((item, index, arr) => arr.indexOf(item) === index)
}
