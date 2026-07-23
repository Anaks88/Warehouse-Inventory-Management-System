import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Navigate } from 'react-router-dom'
import { userService } from '../services'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

const emptyForm = { name: '', email: '', password: '', role_id: '' }

export default function UsersPage() {
  const { hasPermission, user: currentUser } = useAuth()
  const canManage = hasPermission('manage_users')
  const [items, setItems] = useState([])
  const [roles, setRoles] = useState([])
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
      const { data } = await userService.list({ page, search, per_page: 10 })
      setItems(data.data)
      setMeta(data.meta)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (canManage) load()
  }, [page, canManage])

  useEffect(() => {
    if (!canManage) return
    userService
      .roles()
      .then(({ data }) => setRoles(data.data || data))
      .catch(() => {})
  }, [canManage])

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
      email: item.email,
      password: '',
      role_id: item.role?.id || '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        const payload = { ...form }
        if (!payload.password) delete payload.password
        await userService.update(editing.id, payload)
        toast.success('User updated')
      } else {
        await userService.create(form)
        toast.success('User created')
      }
      setModalOpen(false)
      load()
    } catch (error) {
      const errors = error.response?.data?.errors
      toast.error(errors ? Object.values(errors).flat()[0] : 'Save failed')
    }
  }

  const onDelete = async (item) => {
    if (item.id === currentUser?.id) {
      toast.error('You cannot delete your own account')
      return
    }
    if (!confirm(`Delete user ${item.name}?`)) return
    try {
      await userService.remove(item.id)
      toast.success('User deleted')
      load()
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl text-forest">Users</h1>
          <p className="mt-2 text-ink/65">Manage accounts and role-based access.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-forest px-4 py-2.5 text-sm text-paper hover:bg-leaf"
        >
          Add User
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
          placeholder="Search users"
          className="flex-1 rounded-xl border border-leaf/20 bg-white px-4 py-2.5"
        />
        <button type="submit" className="rounded-xl border border-leaf/25 bg-white px-4 py-2.5">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-leaf/15 bg-white/80">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-leaf/10 bg-fog/50 text-forest">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-leaf/5">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3">{item.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-fog px-2 py-1 text-xs text-forest">
                      {item.role?.name}
                    </span>
                  </td>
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
        title={editing ? 'Edit User' : 'Add User'}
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
            <span className="mb-1 block font-medium">Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">
              Password {editing ? '(leave blank to keep)' : ''}
            </span>
            <input
              type="password"
              required={!editing}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Role</span>
            <select
              required
              value={form.role_id}
              onChange={(e) => setForm({ ...form, role_id: e.target.value })}
              className="w-full rounded-xl border border-leaf/20 px-3 py-2"
            >
              <option value="">Select role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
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
