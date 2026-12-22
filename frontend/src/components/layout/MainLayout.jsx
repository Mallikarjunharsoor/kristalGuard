import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import SideBar from './SideBar'
import Navbar from './NavBar'

function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/purchases': 'Purchases',
    '/transfers': 'Transfers',
    '/assignments': 'Assignments',
    '/expenditures': 'Expenditures',
  }

  const currentTitle = pageTitles[location.pathname] || 'Dashboard'

  return (
    <div className="h-screen overflow-hidden bg-[#f6f5f0] flex">

      {/* Sidebar */}
      <div
        className={`fixed inset-0 z-40 h-screen lg:sticky lg:top-0 lg:h-screen lg:self-start lg:shrink-0 lg:inset-auto transition-transform duration-300 ${
          isSidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <SideBar onNavigate={() => setIsSidebarOpen(false)} />
      </div>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 h-screen flex flex-col overflow-hidden">

        {/* Navbar */}
        <Navbar
          title={currentTitle}
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Independently scrollable content */}
        <main className="flex-1 min-h-0 overflow-y-auto p-5 md:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  )
}

export default MainLayout