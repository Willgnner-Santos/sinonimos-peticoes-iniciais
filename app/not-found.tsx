import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="surface rounded-[28px] p-10 text-center">
      <h2 className="text-2xl font-semibold text-white">Registro não encontrado</h2>
      <p className="mt-3 text-sm text-slate-300">O item solicitado não existe ou ainda não foi carregado nas views do banco.</p>
      <Link href="/dashboard" className="mt-6 inline-flex rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/6">
        Voltar ao dashboard
      </Link>
    </div>
  )
}
