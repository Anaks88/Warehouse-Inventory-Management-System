import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Navigate } from 'react-router-dom'
import { supplierService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

const emptyForm = { name: '', contact_number: '', email: '', address: '' }

export default function SuppliersPage() {
  const { hasPermission } = useAuth()
  const canManage = hasPermission('manage_suppliers')
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await supplierService.list({ page, search, per_page: 10 })
      setItems(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load suppliers')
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
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      contact_number: item.contact_number || '',
      email: item.email || '',
      address: item.address || '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await supplierService.update(editing.id, form)
        toast.success('Supplier updated')
      } else {
        await supplierService.create(form)
        toast.success('Supplier created')
      }
      setModalOpen(false)
      load()
    } catch {
      toast.error('Save failed')
    }
  }

  const onDelete = async (item) => {
    if (!confirm(`Delete supplier ${item.name}?`)) return
    try {
      await supplierService.remove(item.id)
      toast.success('Supplier deleted')
      load()
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl text-forest">Suppliers</h1>
          <p className="mt-2 text-ink/65">Maintain supplier contacts and delivery partners.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-forest px-4 py-2.5 text-sm text-paper hover:bg-leaf"
        >
          Add Supplier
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
          placeholder="Search suppliers"
          className="flex-1 rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        />
        <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No suppliers found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/15 bg-white/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-leaf/10 bg-fog/50 text-forest">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-leaf/5">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3">{item.contact_number || '—'}</td>
                  <td className="px-4 py-3">{item.email || '—'}</td>
                  <td className="px-4 py-3 max-w-xs truncate">{item.address || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(item)} className="text-leaf">
                        Edit
                      </button>
                      <button type="button" onClick={() => onDelete(item)} className="text-danger">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          {Object.keys(emptyForm).map((key) => (
            <label key={key} className="block text-sm">
              <span className="mb-1 block font-medium capitalize">{key.replace('_', ' ')}</span>
              {key === 'address' ? (
                <textarea
                  rows={3}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-leaf/20 px-3 py-2"
                />
              ) : (
                <input
                  type={key === 'email' ? 'email' : 'text'}
                  required={key === 'name'}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-leaf/20 px-3 py-2"
                />
              )}
            </label>
          ))}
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
