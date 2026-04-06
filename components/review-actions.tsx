'use client'

import { useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Check, Loader2, MessageSquare, RotateCcw, ThumbsDown, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

type Subject = 'group' | 'term' | 'text'

type Payload = {
  subject: Subject
  reviewKey: Record<string, string | number>
  currentStatus?: string | null
  currentComment?: string | null
  afterSave?: 'refresh' | 'queue'
}

async function submitReview(subject: Subject, body: Record<string, unknown>) {
  const response = await fetch(`/api/review/${subject}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Falha ao salvar revisão.' }))
    throw new Error(error.error || 'Falha ao salvar revisão.')
  }

  return response.json()
}

export function ReviewActions({
  subject,
  reviewKey,
  currentStatus,
  currentComment,
  afterSave = 'refresh',
}: Payload) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [pending, startTransition] = useTransition()
  const [reviewedBy, setReviewedBy] = useState('negocio')
  const [comment, setComment] = useState(currentComment || '')
  const [feedback, setFeedback] = useState('')

  const labels = getLabels(subject)

  const navigateAfterSave = () => {
    if (afterSave === 'queue') {
      const params = new URLSearchParams(searchParams?.toString() || '')
      if (subject !== 'group' && !params.get('status')) {
        params.set('status', 'pendente')
      }
      const href = params.toString() ? `${pathname}?${params.toString()}` : pathname
      window.location.assign(href)
      return
    }

    router.refresh()
  }

  const save = (reviewVote: string, reviewStatus: string, nextComment = comment) => {
    setFeedback('')
    startTransition(async () => {
      try {
        await submitReview(subject, {
          ...reviewKey,
          reviewStatus,
          reviewVote,
          reviewComment: nextComment,
          reviewedBy,
        })

        if (reviewStatus === 'pendente') {
          setComment('')
          setFeedback('Decisão desfeita. O item voltou para pendente.')
        } else {
          setFeedback('Revisão salva com sucesso. Atualizando a fila...')
        }

        navigateAfterSave()
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : 'Erro ao salvar revisão.')
      }
    })
  }

  return (
    <div className="min-w-0 rounded-3xl border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400">
        <MessageSquare className="h-3.5 w-3.5" /> Revisão
      </div>

      <div className="grid min-w-0 gap-3">
        <input
          value={reviewedBy}
          onChange={(e) => setReviewedBy(e.target.value)}
          placeholder="Quem está revisando"
          className="min-w-0 w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
        />
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Comentário opcional"
          rows={3}
          className="min-w-0 w-full max-w-full resize-y rounded-2xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <ActionButton
          pending={pending}
          label={labels.approve}
          icon={<Check className="h-4 w-4" />}
          tone="success"
          onClick={() => save('like', 'aprovado')}
        />
        <ActionButton
          pending={pending}
          label={labels.reject}
          icon={<ThumbsDown className="h-4 w-4" />}
          tone="danger"
          onClick={() => save('dislike', 'reprovado')}
        />
        <ActionButton
          pending={pending}
          label={labels.adjust}
          icon={<Wrench className="h-4 w-4" />}
          tone="warning"
          onClick={() => save('adjust', 'ajustar')}
        />
        {(currentStatus || 'pendente') !== 'pendente' ? (
          <ActionButton
            pending={pending}
            label="Desfazer"
            icon={<RotateCcw className="h-4 w-4" />}
            tone="neutral"
            onClick={() => save('', 'pendente', '')}
          />
        ) : null}
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Status atual: <span className="font-medium text-slate-200">{currentStatus || 'pendente'}</span>
      </p>
      {feedback ? <p className="mt-2 text-xs text-slate-300">{feedback}</p> : null}
    </div>
  )
}

function getLabels(subject: Subject) {
  if (subject === 'term') {
    return { approve: 'Liberar troca', reject: 'Bloquear troca', adjust: 'Ajustar' }
  }
  if (subject === 'text') {
    return { approve: 'Aprovar e seguir', reject: 'Reprovar e seguir', adjust: 'Ajustar' }
  }
  return { approve: 'Aprovar', reject: 'Reprovar', adjust: 'Ajustar' }
}

function ActionButton({
  pending,
  label,
  icon,
  tone,
  onClick,
}: {
  pending: boolean
  label: string
  icon: React.ReactNode
  tone: 'success' | 'warning' | 'danger' | 'neutral'
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={pending}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-70',
        tone === 'success' && 'bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/25',
        tone === 'warning' && 'bg-amber-300/15 text-amber-100 hover:bg-amber-300/25',
        tone === 'danger' && 'bg-rose-400/15 text-rose-100 hover:bg-rose-400/25',
        tone === 'neutral' && 'bg-slate-300/10 text-slate-100 hover:bg-slate-300/20',
      )}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {label}
    </button>
  )
}
