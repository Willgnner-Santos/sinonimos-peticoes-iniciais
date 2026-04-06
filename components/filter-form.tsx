export function FilterForm({
  action,
  fields,
}: {
  action: string
  fields: React.ReactNode
}) {
  return (
    <form action={action} className="surface rounded-[24px] p-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">{fields}</div>
    </form>
  )
}
