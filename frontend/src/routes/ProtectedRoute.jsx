import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, authLoading, user } = useAuth()

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f5f0]">
        <div className="text-center">
          <div className="w-9 h-9 border-4 border-[#e9ede5] border-t-[#68745b] rounded-full animate-spin mx-auto" />

          <p className="text-sm text-[#777d73] mt-4">
            Verifying your session...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Role-based authorization
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default ProtectedRoute