export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-leaf">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-sage/40 border-t-leaf" />
      <p className="text-sm text-ink/70">{label}</p>
    </div>
  )
}
