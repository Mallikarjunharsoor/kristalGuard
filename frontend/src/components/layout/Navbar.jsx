import { Bell, Menu, Search, UserCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
function Navbar({ title, onMenuClick }) {
    const { user } = useAuth()
  return (
    <header className="h-20 bg-white border-b border-[#e8e8e1] px-5 md:px-8 flex items-center justify-between">

      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-xl font-semibold text-[#292e29]">
            {title}
          </h1>

          <p className="text-xs text-[#777d73] mt-1">
            KristalGuard / {title}
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4">

        {/* Search */}
        <button
          className="hidden sm:flex p-2.5 rounded-lg hover:bg-gray-100 text-gray-600"
          aria-label="Search"
        >
          <Search size={20} />
        </button>

        {/* Notifications */}
        <button
          className="relative p-2.5 rounded-lg hover:bg-gray-100 text-gray-600"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#bd5d55] rounded-full" />
        </button>

        {/* User profile */}
    <div className="flex items-center gap-2 border-l border-[#e8e8e1] pl-4">
        <UserCircle size={32} className="text-[#68745b]" />

        <div className="hidden sm:block">
            <p className="text-sm font-medium text-[#292e29]">
                {user?.name || 'User'}
            </p>
            <p className="text-[11px] text-[#777d73] mt-0.5">
                {user?.role?.replaceAll('_', ' ') || 'User'}
            </p>
        </div>
    </div>

      </div>
    </header>
  )
}

export default Navbar