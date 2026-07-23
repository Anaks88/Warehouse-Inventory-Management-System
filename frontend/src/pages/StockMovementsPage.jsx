import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { stockMovementService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import EmptyState from '../components/EmptyState'

const typeLabels = {
  stock_in: 'Stock In',
  stock_out: 'Stock Out',
  adjustment: 'Adjustment',
}

export default function StockMovementsPage() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ page: 1, search: '', type: '' })

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await stockMovementService.list(filters)
      setItems(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load stock movements')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filters.page, filters.type])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-5xl text-forest">Stock History</h1>
        <p className="mt-2 text-ink/65">Audit trail of every stock in, stock out, and adjustment.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setFilters((f) => ({ ...f, page: 1 }))
          load()
        }}
        className="flex flex-wrap gap-3"
      >
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search by product"
          className="min-w-[220px] flex-1 rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        />
        <select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
          className="rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        >
          <option value="">All types</option>
          <option value="stock_in">Stock In</option>
          <option value="stock_out">Stock Out</option>
          <option value="adjustment">Adjustment</option>
        </select>
        <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No stock movements yet" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/15 bg-white/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-leaf/10 bg-fog/50 text-forest">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Changed</th>
                <th className="px-4 py-3">Before → After</th>
                <th className="px-4 py-3">User</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-leaf/5">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {new Date(item.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{item.product?.name}</td>
                  <td className="px-4 py-3">{typeLabels[item.type]}</td>
                  <td className="px-4 py-3">±{item.quantity_changed}</td>
                  <td className="px-4 py-3">
                    {item.quantity_before} → {item.quantity_after}
                  </td>
                  <td className="px-4 py-3">{item.user?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        meta={meta}
        onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
      />
    </div>
  )
}
