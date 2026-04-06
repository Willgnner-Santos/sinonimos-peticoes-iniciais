export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="surface rounded-[24px] p-10 text-center">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
    </div>
  )
}
