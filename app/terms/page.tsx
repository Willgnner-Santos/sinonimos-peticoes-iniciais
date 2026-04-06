import { EmptyState } from '@/components/empty-state'
import { FilterForm } from '@/components/filter-form'
import { PageHeader } from '@/components/page-header'
import { Pagination } from '@/components/pagination'
import { Pill } from '@/components/pill'
import { ReviewActions } from '@/components/review-actions'
import { getTerms, getTermsFilterMeta } from '@/lib/queries'
import { previewText, safeParseInt } from '@/lib/utils'
import {
  bucketLabel,
  columnLabel,
  decisionLabel,
  filterReasonLabel,
  priorityLabel,
  reviewStatusLabel,
  toneForBucket,
  toneForPriority,
  toneForReviewStatus,
} from '@/lib/presenters'

const selectClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white'
const inputClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-slate-500'

export default async function TermsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q : undefined
  const coluna = typeof params.coluna === 'string' ? params.coluna : undefined
  const status = typeof params.status === 'string' ? params.status : 'pendente'
  const priority = typeof params.priority === 'string' ? params.priority : undefined
  const bucket = typeof params.bucket === 'string' ? params.bucket : undefined
  const page = safeParseInt(typeof params.page === 'string' ? params.page : undefined, 1)

  const filters = { q, coluna, status, priority, bucket, page, pageSize: 12 }
  const [result, meta] = await Promise.all([
    getTerms(filters),
    getTermsFilterMeta(filters),
  ])

  return (
    <>
      <PageHeader
        eyebrow="Trocas sugeridas"
        title="Decidir se vale trocar"
        description="A fila já abre em itens pendentes. Quando é aprovado, reprovado ou ajustado, o card sai da fila e a página atualiza para mostrar o próximo caso."
      />

      <FilterForm
        action="/terms"
        fields={
          <>
            <input name="q" defaultValue={q} placeholder="Buscar termo ou termo sugerido..." className={`${inputClass} md:col-span-2`} />
            <select name="coluna" defaultValue={coluna || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
              <option value="">Todas as colunas</option>
              {meta.colunas.map((item) => (
                <option key={item} value={item}>{columnLabel(item)}</option>
              ))}
            </select>
            {meta.statuses.length > 1 ? (
              <select name="status" defaultValue={status || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
                {meta.statuses.map((item) => (
                  <option key={item} value={item}>{reviewStatusLabel(item)}</option>
                ))}
              </select>
            ) : <input type="hidden" name="status" value={status || ''} />}
            {meta.priorities.length > 1 ? (
              <select name="priority" defaultValue={priority || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
                <option value="">Toda a fila</option>
                {meta.priorities.map((item) => (
                  <option key={item} value={item}>{priorityLabel(item)}</option>
                ))}
              </select>
            ) : null}
            {meta.buckets.length > 1 ? (
              <select name="bucket" defaultValue={bucket || ''} className={selectClass} style={{ colorScheme: 'dark' }}>
                <option value="">Todos os tipos</option>
                {meta.buckets.map((item) => (
                  <option key={item} value={item}>{bucketLabel(item)}</option>
                ))}
              </select>
            ) : null}
            <button className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-900">Filtrar</button>
          </>
        }
      />

      <div className="rounded-[24px] border border-white/10 bg-white/4 px-4 py-3 text-sm text-slate-300">
        Esta fila começa em <span className="font-medium text-white">Pendente</span>. <span className="font-medium text-white">Revisar primeiro</span> = sinal mais forte do sistema. <span className="font-medium text-white">Pode esperar</span> = caso menos urgente. <span className="font-medium text-white">Não sugerir troca</span> = o sistema prefere não aplicar sem validação humana.
      </div>

      <Pagination pathname="/terms" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, status, priority, bucket }} />

      {result.rows.length === 0 ? (
        <EmptyState title="Nenhuma troca encontrada" description="Tente limpar os filtros ou trocar o status para ver aprovados, reprovados e itens ajustados." />
      ) : (
        <div className="grid gap-4">
          {result.rows.map((row) => {
            const blocked = row.filter_bucket === 'QUARANTINE'
            return (
              <article key={`${row.coluna}-${row.term}`} className="surface rounded-[24px] p-5">
                <div className="grid gap-5 xl:grid-cols-[1.2fr_0.9fr_360px]">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill value={columnLabel(row.coluna)} />
                      <Pill value={bucketLabel(row.filter_bucket)} tone={toneForBucket(row.filter_bucket)} />
                      {row.front_priority ? <Pill value={priorityLabel(row.front_priority)} tone={toneForPriority(row.front_priority)} /> : null}
                      <Pill value={reviewStatusLabel(row.review_status)} tone={toneForReviewStatus(row.review_status)} />
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{blocked ? 'Troca não recomendada' : 'Troca sugerida'}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-lg font-semibold text-white">
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{row.term}</span>
                        <span className="text-emerald-300">→</span>
                        <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-emerald-100">{row.canonical_term}</span>
                      </div>
                      <p className="mt-3 text-sm text-slate-300">Tipo da sugestão: {decisionLabel(row.decision)}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Explicação em linguagem simples</p>
                      <p className="mt-2 text-base leading-7 text-slate-100">{previewText(row.business_explanation || row.technical_explanation, 340)}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Sinais do sistema</p>
                      <div className="mt-3 space-y-2 text-sm text-slate-200">
                        <div><span className="text-slate-400">Score:</span> {Number(row.group_score || 0).toFixed(2)}</div>
                        <div><span className="text-slate-400">Similaridade:</span> {Number(row.avg_cosine || 0).toFixed(2)}</div>
                        <div><span className="text-slate-400">Confiança:</span> {row.confidence || '-'}</div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Como ler este caso</p>
                      <p className="mt-2 text-sm text-slate-300">{filterReasonLabel(row.filter_reason)}</p>
                      {blocked ? (
                        <p className="mt-3 text-sm text-rose-200">Se você quiser permitir a troca mesmo assim, use <strong>Liberar troca</strong>. Se quiser manter a trava, use <strong>Bloquear troca</strong>.</p>
                      ) : (
                        <p className="mt-3 text-sm text-slate-300">Se a sugestão fizer sentido no negócio, use <strong>Liberar troca</strong>. Se não fizer, use <strong>Bloquear troca</strong>.</p>
                      )}
                    </div>
                  </div>

                  <div className="xl:w-[360px]">
                    <ReviewActions
                      subject="term"
                      reviewKey={{ coluna: row.coluna, term: row.term }}
                      currentStatus={row.review_status}
                      currentComment={row.review_comment}
                      afterSave="queue"
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Pagination pathname="/terms" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, status, priority, bucket }} />
    </>
  )
}
