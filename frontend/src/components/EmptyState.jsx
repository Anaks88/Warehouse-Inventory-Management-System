export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-leaf/25 bg-white/50 px-6 py-12 text-center">
      <h3 className="font-display text-2xl text-forest">{title}</h3>
      {description && <p className="mt-2 text-sm text-ink/60">{description}</p>}
    </div>
  )
}
