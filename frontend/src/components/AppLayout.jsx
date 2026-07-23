import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/', label: 'Dashboard', permission: 'view_dashboard', also: 'view_inventory' },
  { to: '/products', label: 'Products', permission: 'view_products' },
  { to: '/categories', label: 'Categories', permission: 'manage_categories' },
  { to: '/suppliers', label: 'Suppliers', permission: 'manage_suppliers' },
  { to: '/inventory', label: 'Inventory', permission: 'view_inventory' },
  { to: '/stock-movements', label: 'Stock History', permission: 'view_inventory' },
  { to: '/users', label: 'Users', permission: 'manage_users' },
]

export default function AppLayout() {
  const { user, logout, hasPermission } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const visibleNav = navItems.filter(
    (item) => hasPermission(item.permission) || (item.also && hasPermission(item.also)),
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-leaf/10 bg-forest text-paper lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="px-6 py-7">
          <p className="text-xs uppercase tracking-[0.2em] text-sage/80">Operations</p>
          <h1 className="font-display mt-2 text-3xl leading-none">Warehouse</h1>
          <p className="mt-2 text-sm text-fog/80">Inventory control desk</p>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-xl px-4 py-2.5 text-sm transition ${
                  isActive ? 'bg-leaf text-white' : 'text-fog/85 hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-leaf/10 bg-white/70 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-wider text-mint">Signed in</p>
            <p className="font-medium text-forest">{user?.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-fog px-3 py-1 text-xs font-medium text-forest">
              {user?.role?.name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-ink px-4 py-2 text-sm text-paper transition hover:bg-forest"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
