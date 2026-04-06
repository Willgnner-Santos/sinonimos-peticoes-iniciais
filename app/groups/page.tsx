import { ChevronDown } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { FilterForm } from '@/components/filter-form'
import { PageHeader } from '@/components/page-header'
import { Pagination } from '@/components/pagination'
import { Pill } from '@/components/pill'
import { TermCluster } from '@/components/term-cluster'
import { getGroups, getGroupsFilterMeta } from '@/lib/queries'
import { previewText, safeParseInt } from '@/lib/utils'
import {
  columnLabel,
  decisionLabel,
  parsePipeList,
  priorityLabel,
  toneForDecision,
  toneForPriority,
} from '@/lib/presenters'

const selectClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white'
const inputClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-slate-500'

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q : undefined
  const coluna = typeof params.coluna === 'string' ? params.coluna : undefined
  const priority = typeof params.priority === 'string' ? params.priority : undefined
  const decision = typeof params.decision === 'string' ? params.decision : undefined
  const page = safeParseInt(typeof params.page === 'string' ? params.page : undefined, 1)

  const [result, meta] = await Promise.all([
    getGroups({ q, coluna, priority, decision, page, pageSize: 8 }),
    getGroupsFilterMeta({ q, coluna, priority, decision, page, pageSize: 8 }),
  ])

  return (
    <>
      <PageHeader
        eyebrow="Mapa de clusters"
        title="Entender antes de decidir"
        description="Esta tela não é para aprovar nada. Ela existe só para mostrar a ideia do agrupamento sugerido: o que parece andar junto, o que pode gerar dúvida e o que é melhor não misturar."
      />

      <FilterForm
        action="/groups"
        fields={
          <>
            <input name="q" defaultValue={q} placeholder="Buscar termo, canônico ou explicação..." className={`${inputClass} md:col-span-2`} />
            <select name="coluna" defaultValue={coluna || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
              <option value="">Todas as colunas</option>
              {meta.colunas.map((item) => (
                <option key={item} value={item}>{columnLabel(item)}</option>
              ))}
            </select>
            {meta.priorities.length > 1 ? (
              <select name="priority" defaultValue={priority || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
                <option value="">Toda a fila</option>
                {meta.priorities.map((item) => (
                  <option key={item} value={item}>{priorityLabel(item)}</option>
                ))}
              </select>
            ) : null}
            {meta.decisions.length > 1 ? (
              <select name="decision" defaultValue={decision || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
                <option value="">Todos os tipos</option>
                {meta.decisions.map((item) => (
                  <option key={item} value={item}>{decisionLabel(item)}</option>
                ))}
              </select>
            ) : null}
            <button className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-900">Filtrar</button>
          </>
        }
      />

      <div className="rounded-[24px] border border-white/10 bg-white/4 px-4 py-3 text-sm text-slate-300">
        <span className="font-medium text-white">Revisar primeiro</span> = caso mais forte para a fila.{' '}
        <span className="font-medium text-white">Pode esperar</span> = caso menos urgente. Só mostramos filtros que têm dados no momento.
      </div>

      <Pagination pathname="/groups" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, priority, decision }} />

      {result.rows.length === 0 ? (
        <EmptyState title="Nenhum cluster encontrado" description="Tente limpar os filtros ou procurar por outro termo." />
      ) : (
        <div className="grid gap-4">
          {result.rows.map((row) => {
            const approved = parsePipeList(row.approved_variants_joined)
            const rejected = parsePipeList(row.rejected_terms_joined)
            const ambiguous = parsePipeList(row.ambiguous_terms_joined)

            return (
              <article key={row.grupo_id} className="surface rounded-[24px] p-5">
                <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Pill value={columnLabel(row.coluna)} />
                      {row.front_priority ? <Pill value={priorityLabel(row.front_priority)} tone={toneForPriority(row.front_priority)} /> : null}
                      <Pill value={decisionLabel(row.decision_llm)} tone={toneForDecision(row.decision_llm)} />
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Sugestão do sistema</p>
                      <h3 className="mt-2 text-2xl font-semibold text-white">{row.termo_semente || 'Sem termo semente'}</h3>
                      <p className="mt-2 max-w-3xl text-base leading-7 text-slate-200">
                        O sistema entende que estes termos podem ser tratados como a mesma ideia neste contexto.
                      </p>
                    </div>

                    <TermCluster
                      canonical={row.canonical_term_sugerido}
                      seed={row.termo_semente}
                      variants={approved}
                      rejected={rejected}
                      ambiguous={ambiguous}
                    />

                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Explicação em linguagem de negócio</p>
                      <p className="mt-2 text-base leading-8 text-slate-100">
                        {previewText(row.business_explanation || 'Sem explicação disponível.', 520)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Resumo rápido</p>
                      <div className="mt-3 space-y-2 text-sm text-slate-200">
                        <div><span className="text-slate-400">Termo semente:</span> {row.termo_semente || '-'}</div>
                        <div><span className="text-slate-400">Termo principal sugerido:</span> {row.canonical_term_sugerido || 'Sem principal sugerido'}</div>
                        <div><span className="text-slate-400">Termos no grupo:</span> {1 + approved.length}</div>
                        <div><span className="text-slate-400">Termos com dúvida:</span> {ambiguous.length}</div>
                      </div>
                    </div>

                    <details className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <summary className="details-summary flex items-center justify-between text-sm font-medium text-slate-200">
                        Ver detalhes técnicos
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      </summary>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <Metric label="Score do grupo" value={Number(row.group_score || 0).toFixed(2)} />
                        <Metric label="Cosseno médio" value={Number(row.avg_cosine || 0).toFixed(2)} />
                        <Metric label="Jaccard médio" value={Number(row.avg_jaccard || 0).toFixed(2)} />
                      </div>
                      <div className="mt-4 text-sm text-slate-300">
                        <p><span className="text-slate-400">Termos recebidos:</span> {row.candidate_terms_joined || '-'}</p>
                        {row.technical_explanation ? <p className="mt-3"><span className="text-slate-400">Racional técnico:</span> {previewText(row.technical_explanation, 260)}</p> : null}
                      </div>
                    </details>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Pagination pathname="/groups" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, priority, decision }} />
    </>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  )
}
