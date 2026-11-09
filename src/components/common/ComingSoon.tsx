type ComingSoonProps = {
  title: string
  description: string
}

export default function ComingSoon({
  title,
  description,
}: ComingSoonProps) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-slate-600">{description}</p>
        <p className="mt-4 text-sm text-primary">
          This feature is under development.
        </p>
      </div>
    </section>
  )
}

