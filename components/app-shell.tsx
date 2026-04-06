'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Database, Files, LayoutDashboard, Tags } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { href: '/dashboard', label: 'Resumo', icon: LayoutDashboard },
  { href: '/groups', label: 'Mapa de clusters', icon: Database },
  { href: '/terms', label: 'Trocas sugeridas', icon: Tags },
  { href: '/texts', label: 'Textos alterados', icon: Files },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1700px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="surface hidden w-72 shrink-0 rounded-[28px] p-5 lg:block">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">TJGO</p>
              <h1 className="mt-2 text-2xl font-semibold text-white">DIACDE</h1>
              <p className="mt-2 text-sm text-slate-300">
                Painel para validar as sugestões do pipeline.
              </p>
            </div>
          </div>

          <nav className="space-y-2">
            {items.map((item) => {
              const Icon = item.icon
              const active = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition',
                    active ? 'bg-white/12 text-white shadow-lg' : 'text-slate-300 hover:bg-white/6 hover:text-white',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="mt-10 rounded-3xl border border-white/10 bg-black/20 p-4">
            <p className="text-sm font-medium text-white">Fluxo recomendado</p>
            <ol className="mt-3 space-y-2 text-sm text-slate-300">
              <li>1. Use o mapa de clusters só para entender o agrupamento sugerido.</li>
              <li>2. Decida as trocas na tela “Trocas sugeridas”.</li>
              <li>3. Confira um texto por vez na tela “Textos alterados”.</li>
            </ol>
          </div>
        </aside>

        <main className="flex-1">
          <div className="surface mb-6 rounded-[28px] px-5 py-4 lg:hidden">
            <div className="flex flex-wrap gap-2">
              {items.map((item) => {
                const active = pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm',
                      active ? 'border-white/20 bg-white/12 text-white' : 'border-white/10 text-slate-300',
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="space-y-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
