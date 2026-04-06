import { EmptyState } from '@/components/empty-state'
import { FilterForm } from '@/components/filter-form'
import { HighlightedText } from '@/components/highlighted-text'
import { PageHeader } from '@/components/page-header'
import { Pagination } from '@/components/pagination'
import { Pill } from '@/components/pill'
import { ReviewActions } from '@/components/review-actions'
import { getTexts, getTextsFilterMeta } from '@/lib/queries'
import { bucketLabel, columnLabel, priorityLabel, reviewStatusLabel, toneForBucket, toneForPriority, toneForReviewStatus } from '@/lib/presenters'
import { safeParseInt } from '@/lib/utils'

type TraceItem = {
  termo_original: string
  termo_canonico: string
  qtd_substituicoes: number
  grupo_id: string
}

const selectClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white'
const inputClass = 'rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-slate-500'

export default async function TextsPage({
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

  const filters = { q, coluna, status, priority, bucket, page, pageSize: 1 }
  const [result, meta] = await Promise.all([
    getTexts(filters),
    getTextsFilterMeta(filters),
  ])
  const row = result.rows[0]

  return (
    <>
      <PageHeader
        eyebrow="Textos alterados"
        title="Um documento por vez"
        description="A fila já abre em itens pendentes. Depois de aprovar, reprovar ou ajustar, você segue para o próximo documento automaticamente."
      />

      <FilterForm
        action="/texts"
        fields={
          <>
            <input name="q" defaultValue={q} placeholder="Buscar por doc_id, termos alterados ou canônicos..." className={`${inputClass} md:col-span-2`} />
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
        A fila começa em <span className="font-medium text-white">Pendente</span>. <span className="font-medium text-white">Pronto para leitura</span> = caso simples de conferir. <span className="font-medium text-white">Revisar com calma</span> = texto com mais trocas ou impacto maior. Só mostramos filtros que têm dados para a busca atual.
      </div>

      <Pagination pathname="/texts" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, status, priority, bucket }} />

      {!row ? (
        <EmptyState title="Nenhum texto encontrado" description="Tente limpar os filtros ou trocar o status para ver itens já aprovados, reprovados ou ajustados." />
      ) : (
        <TextCase row={row} />
      )}

      <Pagination pathname="/texts" page={result.page} pageSize={result.pageSize} total={result.total} searchParams={{ q, coluna, status, priority, bucket }} />
    </>
  )
}

function TextCase({ row }: { row: Awaited<ReturnType<typeof getTexts>>['rows'][number] }) {
  const trace = parseTrace(row.substituicoes_aplicadas_json)

  return (
    <section className="grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
      <div className="grid gap-4">
        <div className="surface rounded-[24px] p-5">
          <div className="flex flex-wrap gap-2">
            <Pill value={`Documento ${row.doc_id}`} />
            <Pill value={columnLabel(row.coluna)} />
            <Pill value={bucketLabel(row.front_bucket)} tone={toneForBucket(row.front_bucket)} />
            {row.front_priority ? <Pill value={priorityLabel(row.front_priority)} tone={toneForPriority(row.front_priority)} /> : null}
            <Pill value={reviewStatusLabel(row.review_status)} tone={toneForReviewStatus(row.review_status)} />
            <Pill value={`${row.qtd_substituicoes} substituições`} />
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold text-white">Texto original</h3>
              <p className="mt-1 text-sm text-slate-400">Leitura completa para entender o contexto do documento.</p>
              <div className="mt-3">
                <HighlightedText value={row.texto_original} mode="source" className="max-h-[720px] overflow-auto" />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Texto analítico marcado</h3>
                <p className="mt-1 text-sm text-slate-400">Amarelo = termo encontrado pelo pipeline.</p>
                <div className="mt-3">
                  <HighlightedText value={row.texto_analitico_marcado || row.texto_analitico} mode="source" className="max-h-[330px] overflow-auto" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white">Texto com sugestão aplicada</h3>
                <p className="mt-1 text-sm text-slate-400">Verde = termo sugerido pelo sistema.</p>
                <div className="mt-3">
                  <HighlightedText value={row.texto_canonico_marcado || row.texto_canonico} mode="target" className="max-h-[330px] overflow-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="surface rounded-[24px] p-5">
          <h3 className="text-lg font-semibold text-white">O que mudou neste texto</h3>
          <p className="mt-1 text-sm text-slate-400">Veja exatamente o que foi trocado e quantas vezes isso apareceu.</p>
          <div className="mt-4 space-y-3">
            {trace.length === 0 ? (
              <p className="text-sm text-slate-300">Sem trilha detalhada disponível.</p>
            ) : (
              trace.map((item, index) => (
                <div key={`${item.termo_original}-${index}`} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="flex flex-wrap gap-2">
                    <Pill value={item.termo_original} tone="warning" />
                    <Pill value={`→ ${item.termo_canonico}`} tone="success" />
                  </div>
                  <p className="mt-3 text-sm text-slate-300">Quantidade: {item.qtd_substituicoes}</p>
                  <p className="text-sm text-slate-400">Grupo: {item.grupo_id}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="surface rounded-[24px] p-5">
          <h3 className="text-lg font-semibold text-white">Ação da área de negócio</h3>
          <div className="mt-4">
            <ReviewActions
              subject="text"
              reviewKey={{ docId: row.doc_id, coluna: row.coluna }}
              currentStatus={row.review_status}
              currentComment={row.review_comment}
              afterSave="queue"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function parseTrace(value: string | null | undefined): TraceItem[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
