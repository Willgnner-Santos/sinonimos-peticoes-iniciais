import Link from 'next/link'
import { ArrowRight, Files, Sparkles, Tags } from 'lucide-react'
import { AutoRefresh } from '@/components/auto-refresh'
import { PageHeader } from '@/components/page-header'
import { SimpleKpi } from '@/components/simple-kpi'
import { getDashboardStats } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <>
      <AutoRefresh intervalMs={8000} />

      <PageHeader
        eyebrow="Resumo"
        title="Fila simples para a área de negócio"
        description="Este resumo se atualiza sozinho. Quando a área de negócio aprova, reprova, ajusta ou desfaz alguma coisa, os números refletem a fila atual."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SimpleKpi label="Trocas pendentes" value={String(stats.pendingTerms)} helper="Sugestões termo a termo ainda em fila." />
        <SimpleKpi label="Textos pendentes" value={String(stats.pendingTexts)} helper="Textos aguardando validação visual." />
        <SimpleKpi label="Trocas aprovadas" value={String(stats.approvedTerms)} helper="Trocas liberadas pela área." />
        <SimpleKpi label="Textos aprovados" value={String(stats.approvedTexts)} helper="Textos já conferidos e aprovados." />
        <SimpleKpi label="Trocas reprovadas" value={String(stats.rejectedTerms)} helper="Trocas bloqueadas pela área." />
        <SimpleKpi label="Textos reprovados" value={String(stats.rejectedTexts)} helper="Textos marcados para não seguir." />
        <SimpleKpi label="Trocas ajustadas" value={String(stats.adjustedTerms)} helper="Sugestões que receberam ajuste." />
        <SimpleKpi label="Textos ajustados" value={String(stats.adjustedTexts)} helper="Textos marcados para revisão ou ajuste." />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-4 xl:grid-cols-3">
          <QuickLinkCard
            href="/groups"
            icon={<Sparkles className="h-5 w-5" />}
            title="1. Entendedimento dos clusters"
            description="Tela só para entender a lógica do agrupamento sugerido. Serve como visão de apoio, não entra no BI da fila."
          />
          <QuickLinkCard
            href="/terms?status=pendente"
            icon={<Tags className="h-5 w-5" />}
            title="2. Decisão das trocas"
            description="Aqui libera, bloqueia, ajusta ou desfaz a troca termo por termo."
          />
          <QuickLinkCard
            href="/texts?status=pendente"
            icon={<Files className="h-5 w-5" />}
            title="3. Conferir um texto por vez"
            description="Análise do impacto no documento real com destaque amarelo e verde e siga para o próximo caso."
          />
        </div>

        <div className="surface rounded-[24px] p-5">
          <h3 className="text-lg font-semibold text-white">Como ler os rótulos</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <p><span className="font-medium text-white">Pendente</span> = ainda precisa de decisão humana.</p>
            <p><span className="font-medium text-white">Aprovado</span> = a área de negócio validou o item.</p>
            <p><span className="font-medium text-white">Reprovado</span> = a área de negócio bloqueou o item.</p>
            <p><span className="font-medium text-white">Ajustar</span> = o item existe, mas precisa de revisão manual.</p>
            <p><span className="font-medium text-white">Desfazer</span> = volta o item para pendente em caso de clique indevido.</p>
          </div>
        </div>
      </section>
    </>
  )
}

function QuickLinkCard({
  href,
  icon,
  title,
  description,
}: {
  href: string
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Link href={href} className="surface rounded-[24px] p-5 transition hover:-translate-y-0.5 hover:bg-white/8">
      <div className="flex items-center gap-3 text-slate-200">
        {icon}
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <p className="mt-3 text-sm text-slate-300">{description}</p>
      <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-200">
        Abrir <ArrowRight className="h-4 w-4" />
      </div>
    </Link>
  )
}
