import {
  LayoutDashboard,
  ShoppingCart,
  ArrowLeftRight,
  ClipboardList,
  PackageMinus,
  Activity,
  LogOut,
  ShieldCheck,
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navigationItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Purchases', path: '/purchases', icon: ShoppingCart },
  { name: 'Transfers', path: '/transfers', icon: ArrowLeftRight },
  { name: 'Assignments', path: '/assignments', icon: ClipboardList },
  { name: 'Expenditures', path: '/expenditures', icon: PackageMinus },
]

function SideBar({ onNavigate }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <aside className="w-64 min-h-screen bg-[#292f29] text-white flex flex-col p-5">

      {/* Branding */}
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 bg-[#68745b] rounded-xl flex items-center justify-center">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h1 className="text-xl font-semibold tracking-wide">
            KristalGuard
          </h1>
          <p className="text-xs text-gray-400">
            Asset Management
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">

        <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
          Main Menu
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              onClick={onNavigate}
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#68745b] text-white'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          )
        })}

        {/* Admin Only: Stock Movements */}
        {user?.role === 'ADMIN' && (
          <NavLink
            onClick={onNavigate}
            to="/stock-movements"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-[#68745b] text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Activity size={19} strokeWidth={1.8} />
            <span className="text-sm font-medium">
              Stock Movements
            </span>
          </NavLink>
        )}

      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
      >
        <LogOut size={19} />
        <span className="text-sm font-medium">
          Logout
        </span>
      </button>

    </aside>
  )
}

export default SideBar