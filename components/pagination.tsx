import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Pagination({
  pathname,
  page,
  pageSize,
  total,
  searchParams,
}: {
  pathname: string
  page: number
  pageSize: number
  total: number
  searchParams: Record<string, string | undefined>
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const end = Math.min(total, currentPage * pageSize)

  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams()
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    params.set('page', String(nextPage))
    return `${pathname}?${params.toString()}`
  }

  const pageNumbers = buildPageNumbers(currentPage, totalPages)

  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-white/10 bg-white/4 px-4 py-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-medium text-slate-200">
          Mostrando {start}–{end} de {total} registros
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Página {currentPage} de {totalPages} · {pageSize} por página
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {currentPage > 1 ? (
          <PageLink href={makeHref(1)}>Primeira</PageLink>
        ) : (
          <DisabledPageLink>Primeira</DisabledPageLink>
        )}

        {currentPage > 1 ? (
          <PageLink href={makeHref(currentPage - 1)}>Anterior</PageLink>
        ) : (
          <DisabledPageLink>Anterior</DisabledPageLink>
        )}

        <div className="hidden items-center gap-2 md:flex">
          {pageNumbers.map((item, index) =>
            item === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 text-sm text-slate-500">
                ...
              </span>
            ) : item === currentPage ? (
              <span
                key={item}
                className="rounded-full border border-white/15 bg-white/12 px-3 py-2 text-sm font-semibold text-white"
              >
                {item}
              </span>
            ) : (
              <PageLink key={item} href={makeHref(item)} compact>
                {item}
              </PageLink>
            ),
          )}
        </div>

        {currentPage < totalPages ? (
          <PageLink href={makeHref(currentPage + 1)}>Próxima</PageLink>
        ) : (
          <DisabledPageLink>Próxima</DisabledPageLink>
        )}

        {currentPage < totalPages ? (
          <PageLink href={makeHref(totalPages)}>Última</PageLink>
        ) : (
          <DisabledPageLink>Última</DisabledPageLink>
        )}
      </div>
    </div>
  )
}

function PageLink({ href, children, compact = false }: { href: string; children: React.ReactNode; compact?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        'rounded-full border border-white/10 bg-black/20 text-sm text-slate-100 transition hover:bg-white/8',
        compact ? 'px-3 py-2' : 'px-4 py-2',
      )}
    >
      {children}
    </Link>
  )
}

function DisabledPageLink({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-black/10 px-4 py-2 text-sm text-slate-500">
      {children}
    </span>
  )
}

function buildPageNumbers(current: number, total: number): Array<number | '...'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: Array<number | '...'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push('...')
  for (let i = start; i <= end; i += 1) pages.push(i)
  if (end < total - 1) pages.push('...')
  pages.push(total)

  return pages
}
