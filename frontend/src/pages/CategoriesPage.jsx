import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { categoryService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

export default function CategoriesPage() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('manage_categories')
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await categoryService.list({ page, search, per_page: 10 })
      setItems(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (canManage) load()
  }, [page, canManage])

  if (!canManage) return <Navigate to="/" replace />

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', description: '' })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({ name: item.name, description: item.description || '' })
    setModalOpen(true)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await categoryService.update(editing.id, form)
        toast.success('Category updated')
      } else {
        await categoryService.create(form)
        toast.success('Category created')
      }
      setModalOpen(false)
      load()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed')
    }
  }

  const onDelete = async (item) => {
    if (!confirm(`Delete category ${item.name}?`)) return
    try {
      await categoryService.remove(item.id)
      toast.success('Category deleted')
      load()
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl text-forest">Categories</h1>
          <p className="mt-2 text-ink/65">Organize products into clear category groups.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-forest px-4 py-2.5 text-sm text-paper hover:bg-leaf"
        >
          Add Category
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          load()
        }}
        className="flex gap-3"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories"
          className="flex-1 rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        />
        <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No categories yet" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-leaf/15 bg-white/80 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-forest">{item.name}</h3>
                  <p className="mt-1 text-sm text-ink/60">{item.description || 'No description'}</p>
                  <p className="mt-3 text-xs text-mint">{item.products_count ?? 0} products</p>
                </div>
                <div className="flex gap-2 text-sm">
                  <button type="button" onClick={() => openEdit(item)} className="text-leaf">
                    Edit
                  </button>
                  <button type="button" onClick={() => onDelete(item)} className="text-danger">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Name</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl px-4 py-2">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-forest px-4 py-2 text-paper">
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
