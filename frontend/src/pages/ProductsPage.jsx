import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { categoryService, productService, supplierService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

const emptyForm = {
  name: '',
  sku: '',
  category_id: '',
  supplier_id: '',
  quantity: 0,
  price: '',
  minimum_stock_level: 10,
  image: null,
}

export default function ProductsPage() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('manage_products')
  const [products, setProducts] = useState([])
  const [meta, setMeta] = useState(null)
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', category_id: '', page: 1 })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await productService.list(filters)
      setProducts(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filters.page, filters.category_id])

  useEffect(() => {
    Promise.all([
      categoryService.list({ per_page: 100 }),
      supplierService.list({ per_page: 100 }),
    ])
      .then(([cats, sups]) => {
        setCategories(cats.data.data || cats.data)
        setSuppliers(sups.data.data || sups.data)
      })
      .catch(() => {})
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      sku: product.sku,
      category_id: product.category_id,
      supplier_id: product.supplier_id || '',
      quantity: product.quantity,
      price: product.price,
      minimum_stock_level: product.minimum_stock_level,
      image: null,
    })
    setModalOpen(true)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'image') {
        if (value) payload.append('image', value)
      } else if (value !== '' && value !== null && value !== undefined) {
        payload.append(key, value)
      }
    })

    try {
      if (editing) {
        await productService.update(editing.id, payload)
        toast.success('Product updated')
      } else {
        await productService.create(payload)
        toast.success('Product created')
      }
      setModalOpen(false)
      load()
    } catch (error) {
      const errors = error.response?.data?.errors
      toast.error(errors ? Object.values(errors).flat()[0] : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (product) => {
    if (!confirm(`Delete ${product.name}?`)) return
    try {
      await productService.remove(product.id)
      toast.success('Product deleted')
      load()
    } catch {
      toast.error('Delete failed')
    }
  }

  const onSearch = (e) => {
    e.preventDefault()
    setFilters((f) => ({ ...f, page: 1 }))
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl text-forest">Products</h1>
          <p className="mt-2 text-ink/65">Search, filter, and manage the product catalog.</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-paper hover:bg-leaf"
          >
            Add Product
          </button>
        )}
      </div>

      <form onSubmit={onSearch} className="flex flex-wrap gap-3">
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search name or SKU"
          className="min-w-[220px] flex-1 rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        />
        <select
          value={filters.category_id}
          onChange={(e) => setFilters({ ...filters, category_id: e.target.value, page: 1 })}
          className="rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <EmptyState title="No products found" description="Try adjusting filters or add a product." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/15 bg-white/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-leaf/10 bg-fog/50 text-forest">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-leaf/5">
                  <td className="px-4 py-3 font-medium text-forest">{product.name}</td>
                  <td className="px-4 py-3 text-ink/70">{product.sku}</td>
                  <td className="px-4 py-3">{product.category?.name}</td>
                  <td className="px-4 py-3">{product.quantity}</td>
                  <td className="px-4 py-3">${Number(product.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {product.is_low_stock ? (
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-warn">
                        Low stock
                      </span>
                    ) : (
                      <span className="rounded-full bg-fog px-2 py-1 text-xs text-leaf">OK</span>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openEdit(product)} className="text-leaf">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(product)}
                          className="text-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={(page) => setFilters({ ...filters, page })} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product'}
        wide
      >
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          {[
            ['name', 'Name', 'text'],
            ['sku', 'SKU', 'text'],
            ['price', 'Price', 'number'],
            ['minimum_stock_level', 'Minimum Stock', 'number'],
          ].map(([key, label, type]) => (
            <label key={key} className="block text-sm">
              <span className="mb-1 block font-medium">{label}</span>
              <input
                type={type}
                required
                step={key === 'price' ? '0.01' : undefined}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full rounded-xl border border-leaf/20 px-3 py-2"
              />
            </label>
          ))}
          {!editing && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Initial Quantity</span>
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full rounded-xl border border-leaf/20 px-3 py-2"
              />
            </label>
          )}
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Category</span>
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            >
              <option value="">Select</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Supplier</span>
            <select
              value={form.supplier_id}
              onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            >
              <option value="">None</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium">Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl px-4 py-2">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-forest px-4 py-2 text-paper disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
