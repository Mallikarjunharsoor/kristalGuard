import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f6f5f0] px-4 py-10">

      <div className="w-full max-w-md bg-white rounded-2xl border border-[#e8e8e1] shadow-sm p-8">

        {/* Branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#e9ede5] flex items-center justify-center text-[#68745b]">
            <ShieldCheck size={30} />
          </div>

          <h1 className="text-2xl font-semibold text-[#292e29] mt-4">
            KristalGuard
          </h1>

          <p className="text-sm text-[#777d73] mt-2">
            Military Asset & Logistics Management
          </p>
        </div>

        {/* Heading */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-[#292e29]">
            Welcome back
          </h2>
          <p className="text-sm text-[#777d73] mt-1">
            Sign in to access your dashboard.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-[#292e29] mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              className="w-full px-4 py-3 rounded-lg border border-[#e8e8e1] outline-none focus:border-[#68745b] focus:ring-2 focus:ring-[#e9ede5] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#292e29] mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full px-4 py-3 pr-12 rounded-lg border border-[#e8e8e1] outline-none focus:border-[#68745b] focus:ring-2 focus:ring-[#e9ede5] text-sm"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777d73]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-[#bd5d55] bg-red-50 rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#68745b] hover:bg-[#505d45] disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

        </form>

        <p className="text-xs text-center text-[#a1a59d] mt-8">
          Secure access · Authorized personnel only
        </p>

      </div>
    </div>
  )
}

export default Login