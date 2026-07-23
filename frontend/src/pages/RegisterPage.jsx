import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created')
      navigate('/')
    } catch (error) {
      const errors = error.response?.data?.errors
      const message = errors
        ? Object.values(errors).flat().join(' ')
        : error.response?.data?.message || 'Registration failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-leaf/15 bg-white/90 p-8 shadow-xl">
        <h1 className="font-display text-5xl text-forest">Register</h1>
        <p className="mt-2 text-sm text-ink/65">New accounts start with Staff permissions.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {['name', 'email', 'password', 'password_confirmation'].map((field) => (
            <label key={field} className="block text-sm">
              <span className="mb-1.5 block font-medium capitalize text-forest">
                {field.replace('_', ' ')}
              </span>
              <input
                type={field.includes('password') ? 'password' : field === 'email' ? 'email' : 'text'}
                required
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full rounded-xl border border-leaf/20 bg-paper px-4 py-3 outline-none ring-leaf/30 focus:ring-2"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-forest py-3 font-medium text-paper hover:bg-leaf disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-leaf hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
