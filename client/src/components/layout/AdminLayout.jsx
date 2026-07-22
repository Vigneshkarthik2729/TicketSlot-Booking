import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/seats', label: 'Seats' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/transactions', label: 'Transactions' },
]

const navClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-600 text-white'
      : 'text-ink-300 hover:bg-ink-800 hover:text-white'
  }`

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-ink-100">
      <aside className="hidden w-60 shrink-0 flex-col bg-ink-950 text-white md:flex">
        <div className="border-b border-ink-800 px-5 py-5">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold">
              A
            </span>
            <div>
              <p className="font-display text-lg leading-tight">TokenBook</p>
              <p className="text-xs text-ink-400">Admin Console</p>
            </div>
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={navClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-ink-800 p-4">
          <p className="mb-2 truncate text-xs text-ink-400">{user?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm text-ink-400 transition hover:text-white"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <span className="font-display text-lg text-ink-900">Admin</span>
          </div>
          <p className="hidden text-sm text-ink-500 md:block">
            Manage events, seats & bookings
          </p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-800">
              Admin
            </span>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-ink-200 bg-white px-2 py-2 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                  isActive ? 'bg-brand-600 text-white' : 'text-ink-600'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
