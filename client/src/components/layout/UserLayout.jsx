import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-brand-700' : 'text-ink-600 hover:text-ink-900'
  }`

export default function UserLayout() {
  const { isAuthenticated, user, walletRupees, logout } = useAuth()

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="sticky top-0 z-40 border-b border-ink-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/events" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              T
            </span>
            <span className="font-display text-xl tracking-tight text-ink-900">
              TokenBook
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/events" className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/wallet" className={navLinkClass}>
              Wallet
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/wallet"
                  className="hidden rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 sm:inline-flex"
                >
                  ₹{Number(walletRupees).toLocaleString('en-IN')}
                </Link>
                <span className="hidden text-sm text-ink-500 md:inline">
                  {user?.name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg bg-ink-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-ink-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-ink-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-ink-800"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        <nav className="flex gap-4 overflow-x-auto border-t border-ink-100 px-4 py-2 md:hidden">
          <NavLink to="/events" className={navLinkClass}>
            Events
          </NavLink>
          <NavLink to="/wallet" className={navLinkClass}>
            Wallet
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass}>
            Bookings
          </NavLink>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
