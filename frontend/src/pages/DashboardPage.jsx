import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { dashboardService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

const typeLabels = {
  stock_in: 'Stock In',
  stock_out: 'Stock Out',
  adjustment: 'Adjustment',
}

export default function DashboardPage() {
  const { hasPermission } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService
      .get()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (!hasPermission('view_dashboard') && !hasPermission('view_inventory')) {
    return <Navigate to="/products" replace />
  }

  if (loading) return <LoadingSpinner label="Loading dashboard..." />
  if (!data) return null

  const cards = [
    { label: 'Total Products', value: data.stats.total_products },
    { label: 'Categories', value: data.stats.total_categories },
    { label: 'Total Stock', value: data.stats.total_stock },
    { label: 'Low Stock', value: data.stats.low_stock_count, warn: true },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-5xl text-forest">Dashboard</h1>
        <p className="mt-2 text-ink/65">Live snapshot of warehouse health and recent activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border p-5 ${
              card.warn ? 'border-warn/30 bg-amber-50' : 'border-leaf/15 bg-white/80'
            }`}
          >
            <p className="text-sm text-ink/60">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold text-forest">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-leaf/15 bg-white/80 p-5">
          <h2 className="font-display text-3xl text-forest">Low Stock Products</h2>
          <div className="mt-4 space-y-3">
            {data.low_stock_products.length === 0 && (
              <p className="text-sm text-ink/55">All products are above minimum levels.</p>
            )}
            {data.low_stock_products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-xl bg-amber-50/80 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-forest">{product.name}</p>
                  <p className="text-xs text-ink/55">{product.sku}</p>
                </div>
                <p className="text-sm font-semibold text-warn">
                  {product.quantity} / min {product.minimum_stock_level}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-leaf/15 bg-white/80 p-5">
          <h2 className="font-display text-3xl text-forest">Recent Stock Activities</h2>
          <div className="mt-4 space-y-3">
            {data.recent_stock_activities.length === 0 && (
              <p className="text-sm text-ink/55">No stock movements yet.</p>
            )}
            {data.recent_stock_activities.map((move) => (
              <div
                key={move.id}
                className="flex items-center justify-between rounded-xl bg-paper px-4 py-3"
              >
                <div>
                  <p className="font-medium text-forest">{move.product?.name}</p>
                  <p className="text-xs text-ink/55">
                    {typeLabels[move.type]} · {move.user?.name}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold text-leaf">±{move.quantity_changed}</p>
                  <p className="text-xs text-ink/50">
                    {new Date(move.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
