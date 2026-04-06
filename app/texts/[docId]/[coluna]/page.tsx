import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { HighlightedText } from '@/components/highlighted-text'
import { PageHeader } from '@/components/page-header'
import { Pill } from '@/components/pill'
import { ReviewActions } from '@/components/review-actions'
import { getTextDetail } from '@/lib/queries'
import { bucketLabel, columnLabel, reviewStatusLabel, toneForBucket, toneForReviewStatus } from '@/lib/presenters'

type TraceItem = {
  termo_original: string
  termo_canonico: string
  qtd_substituicoes: number
  grupo_id: string
}

export default async function TextDetailPage({
  params,
}: {
  params: Promise<{ docId: string; coluna: string }>
}) {
  const { docId, coluna } = await params
  const detail = await getTextDetail(Number(docId), coluna)

  if (!detail) notFound()

  const trace = parseTrace(detail.substituicoes_aplicadas_json)

  return (
    <>
      <PageHeader
        eyebrow="Detalhe"
        title={`Documento ${detail.doc_id} · ${columnLabel(detail.coluna)}`}
        description="Leitura completa com destaque visual. O amarelo mostra o que foi encontrado e o verde mostra a sugestão do sistema."
        actions={<Link href="/texts" className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/6"><span className="inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4" /> Voltar</span></Link>}
      />

      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
        <div className="grid gap-4">
          <div className="surface rounded-[24px] p-5">
            <div className="flex flex-wrap gap-2">
              <Pill value={bucketLabel(detail.front_bucket)} tone={toneForBucket(detail.front_bucket)} />
              <Pill value={reviewStatusLabel(detail.review_status)} tone={toneForReviewStatus(detail.review_status)} />
              <Pill value={`${detail.qtd_substituicoes} substituições`} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Texto original</h3>
            <p className="mt-1 text-sm text-slate-400">Leitura completa para entender o contexto do documento.</p>
            <div className="mt-3">
              <HighlightedText value={detail.texto_original} mode="source" className="max-h-[620px] overflow-auto" />
            </div>
          </div>

          <div className="surface rounded-[24px] p-5">
            <h3 className="text-lg font-semibold text-white">Texto analítico marcado</h3>
            <p className="mt-1 text-sm text-slate-400">Amarelo = termo identificado pelo pipeline.</p>
            <div className="mt-3">
              <HighlightedText value={detail.texto_analitico_marcado || detail.texto_analitico} mode="source" className="max-h-[420px] overflow-auto" />
            </div>
          </div>

          <div className="surface rounded-[24px] p-5">
            <h3 className="text-lg font-semibold text-white">Texto com sugestão aplicada</h3>
            <p className="mt-1 text-sm text-slate-400">Verde = termo sugerido pelo sistema. Use esta coluna como comparação final.</p>
            <div className="mt-3">
              <HighlightedText value={detail.texto_canonico_marcado || detail.texto_canonico} mode="target" className="max-h-[420px] overflow-auto" />
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="surface rounded-[24px] p-5">
            <h3 className="text-lg font-semibold text-white">Mapa das substituições</h3>
            <p className="mt-1 text-sm text-slate-400">Aqui você vê exatamente o que foi trocado e em qual grupo a troca nasceu.</p>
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
                reviewKey={{ docId: detail.doc_id, coluna: detail.coluna }}
                currentStatus={detail.review_status}
                currentComment={detail.review_comment}
              />
            </div>
          </div>
        </div>
      </section>
    </>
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
