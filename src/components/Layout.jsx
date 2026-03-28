import { Outlet, Link, useLocation } from 'react-router-dom'
import { Home, Search, PlusCircle, MessageCircle, User } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'

const Layout = () => {
  const location = useLocation()
  const { isAuthenticated, profile } = useAuth()

  const isActive = (path) => location.pathname === path

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Cerca' },
    { path: '/create', icon: PlusCircle, label: 'Pubblica' },
    { path: '/messages', icon: MessageCircle, label: 'Messaggi' },
    { path: '/profile', icon: User, label: 'Profilo' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-rented-400 to-rented-600 rounded-xl flex items-center justify-center shadow-lg shadow-rented-500/30">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="font-display font-semibold text-xl">Rented</span>
          </Link>

          {isAuthenticated ? (
            <Link to="/profile" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-medium text-gray-600">
                    {profile?.full_name?.charAt(0) || 'U'}
                  </span>
                )}
              </div>
            </Link>
          ) : (
            <Link to="/auth" className="btn-primary text-sm py-2 px-4">
              Accedi
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
        <div className="max-w-lg mx-auto px-4">
          <div className="flex justify-around py-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={isAuthenticated || path === '/' ? path : '/auth'}
                className={`flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-colors ${
                  isActive(path)
                    ? 'text-rented-500'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon size={22} strokeWidth={isActive(path) ? 2.5 : 2} />
                <span className="text-xs font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </div>
  )
}

export default Layout
