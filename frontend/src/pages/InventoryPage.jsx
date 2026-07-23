import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { inventoryService, productService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

export default function InventoryPage() {
  const { hasPermission } = useAuth()
  const canUpdate =
    hasPermission('update_stock') ||
    hasPermission('manage_inventory') ||
    hasPermission('manage_stock_movement')
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [lowStock, setLowStock] = useState(false)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ product_id: '', quantity: 1, notes: '' })

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await inventoryService.list({
        page,
        search,
        low_stock: lowStock || undefined,
        per_page: 10,
      })
      setItems(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [page, lowStock])

  useEffect(() => {
    productService
      .list({ per_page: 100 })
      .then(({ data }) => setProducts(data.data))
      .catch(() => {})
  }, [])

  const openModal = (type) => {
    setForm({ product_id: '', quantity: type === 'set' ? 0 : 1, notes: '' })
    setModal(type)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      if (modal === 'in') await inventoryService.stockIn(form)
      if (modal === 'out') await inventoryService.stockOut(form)
      if (modal === 'set') await inventoryService.updateQuantity(form)
      toast.success('Stock updated')
      setModal(null)
      load()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Stock update failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl text-forest">Inventory</h1>
          <p className="mt-2 text-ink/65">Stock in, stock out, and quantity adjustments.</p>
        </div>
        {canUpdate && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openModal('in')}
              className="rounded-xl bg-leaf px-4 py-2.5 text-sm text-paper"
            >
              Stock In
            </button>
            <button
              type="button"
              onClick={() => openModal('out')}
              className="rounded-xl bg-warn px-4 py-2.5 text-sm text-white"
            >
              Stock Out
            </button>
            <button
              type="button"
              onClick={() => openModal('set')}
              className="rounded-xl bg-forest px-4 py-2.5 text-sm text-paper"
            >
              Set Quantity
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setPage(1)
            load()
          }}
          className="flex flex-1 gap-3"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory"
            className="w-full rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
          />
          <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
            Search
          </button>
        </form>
        <label className="flex items-center gap-2 rounded-xl border border-leaf/20 bg-white px-4 py-2.5 text-sm">
          <input
            type="checkbox"
            checked={lowStock}
            onChange={(e) => {
              setLowStock(e.target.checked)
              setPage(1)
            }}
          />
          Low stock only
        </label>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No inventory records" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/15 bg-white/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-leaf/10 bg-fog/50 text-forest">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Min Level</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const product = item.product
                const isLow = product && product.quantity <= product.minimum_stock_level
                return (
                  <tr key={item.id} className="border-b border-leaf/5">
                    <td className="px-4 py-3 font-medium">{product?.name}</td>
                    <td className="px-4 py-3">{product?.sku}</td>
                    <td className="px-4 py-3">{item.location || '—'}</td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3">{product?.minimum_stock_level}</td>
                    <td className="px-4 py-3">
                      {isLow ? (
                        <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-warn">
                          Low
                        </span>
                      ) : (
                        <span className="rounded-full bg-fog px-2 py-1 text-xs text-leaf">OK</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={
          modal === 'in' ? 'Stock In' : modal === 'out' ? 'Stock Out' : 'Update Quantity'
        }
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Product</span>
            <select
              required
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.quantity} in stock)
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">
              {modal === 'set' ? 'New Quantity' : 'Quantity'}
            </span>
            <input
              type="number"
              min={modal === 'set' ? 0 : 1}
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Notes</span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModal(null)} className="rounded-xl px-4 py-2">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-forest px-4 py-2 text-paper">
              Confirm
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
