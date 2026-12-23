import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  Package,
  PackageCheck,
  ClipboardList,
  PackageMinus,
  CalendarDays,
  ArrowLeftRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import StockDistribution from '../components/common/StockDistribution'
import RecentActivity from '../components/common/RecentActivity'
import { useNavigate } from 'react-router-dom'
import { Users } from 'lucide-react'

import StatCard from '../components/common/StatCard'
function DashBoard() {
    const { user } = useAuth()
    const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const today = new Date().toLocaleDateString('en-CA', {
  timeZone: 'Asia/Kolkata',
})

const firstDayOfMonth = `${today.slice(0, 7)}-01`

const [filters, setFilters] = useState({
  startDate: firstDayOfMonth,
  endDate: today,
  baseId: '',
  category: '',
})

const [bases, setBases] = useState([])
const [categories, setCategories] = useState([])
const [showBreakdown, setShowBreakdown] = useState(false)

useEffect(() => {
  const fetchFilterData = async () => {
    try {
      const assetsResponse = await api.get('/assets')

      const uniqueCategories = [
        ...new Set(
          assetsResponse.data.assets.map(asset => asset.category)
        ),
      ].sort()

      setCategories(uniqueCategories)

      if (user?.role === 'ADMIN') {
        const basesResponse = await api.get('/bases')
        setBases(basesResponse.data.bases)
      }

    } catch (err) {
      console.error('Failed to load dashboard filters:', err)
    }
  }

  fetchFilterData()
}, [user?.role])

  useEffect(() => {
  const fetchStats = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/dashboard/stats', {
        params: {
          startDate: filters.startDate,
          endDate: filters.endDate,
          ...(filters.baseId && { baseId: filters.baseId }),
          ...(filters.category && { category: filters.category }),
        },
      })

      setStats(response.data.stats)

    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load dashboard statistics'
      )
    } finally {
      setLoading(false)
    }
  }

  fetchStats()
}, [
  filters.startDate,
  filters.endDate,
  filters.baseId,
  filters.category,
])

 return (
  <div className="space-y-8">

    
    {/* Welcome Section */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h2 className="text-2xl font-semibold text-[#292e29]">
                Welcome back, {user?.name?.split(' ')[0] || 'User'}
            </h2>
            <p className="text-sm text-[#777d73] mt-1">
                Here's an overview of your military asset operations.
            </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#777d73] bg-white border border-[#e8e8e1] rounded-lg px-4 py-2.5 w-fit">
            <CalendarDays size={17} />
                {new Date().toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                })}
        </div>
    </div>
    {user?.role === 'ADMIN' && (
  <button
    onClick={() => navigate('/users')}
    className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#68745b] text-white hover:bg-[#59634f] transition"
  >
    <Users size={18} />
    User Management
  </button>
)}

    {/* Dashboard Filters */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#e8e8e1] rounded-xl p-5">

  <div>
    <label className="block text-sm font-medium text-[#777d73] mb-2">
      Start Date
    </label>
    <input
      type="date"
      value={filters.startDate}
      max={filters.endDate}
      onChange={(e) =>
        setFilters(prev => ({ ...prev, startDate: e.target.value }))
      }
      className="w-full border border-[#e8e8e1] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#68745b]"
    />
  </div>

  <div>
    <label className="block text-sm font-medium text-[#777d73] mb-2">
      End Date
    </label>
    <input
      type="date"
      value={filters.endDate}
      min={filters.startDate}
      max={today}
      onChange={(e) =>
        setFilters(prev => ({ ...prev, endDate: e.target.value }))
      }
      className="w-full border border-[#e8e8e1] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#68745b]"
    />
  </div>

  {user?.role === 'ADMIN' && (
    <div>
      <label className="block text-sm font-medium text-[#777d73] mb-2">
        Base
      </label>
      <select
        value={filters.baseId}
        onChange={(e) =>
          setFilters(prev => ({ ...prev, baseId: e.target.value }))
        }
        className="w-full border border-[#e8e8e1] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#68745b]"
      >
        <option value="">All Bases</option>
        {bases.map(base => (
          <option key={base.id} value={base.id}>
            {base.name}
          </option>
        ))}
      </select>
    </div>
  )}

  <div>
    <label className="block text-sm font-medium text-[#777d73] mb-2">
      Equipment Type
    </label>
    <select
      value={filters.category}
      onChange={(e) =>
        setFilters(prev => ({ ...prev, category: e.target.value }))
      }
      className="w-full border border-[#e8e8e1] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#68745b]"
    >
      <option value="">All Equipment Types</option>
      {categories.map(category => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  </div>

</div>

    {/* Loading and Error States */}
    {loading && (
      <p className="text-sm text-[#777d73]">Loading statistics...</p>
    )}

    {error && (
      <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
        {error}
      </div>
    )}

    {/* Statistics Cards */}
{stats && (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">

    <StatCard
      title="Opening Balance"
      value={stats.openingBalance}
      icon={Package}
      description="Stock at period start"
    />

    <StatCard
      title="Closing Balance"
      value={stats.closingBalance}
      icon={PackageCheck}
      description="Stock at period end"
    />

    <StatCard
      title="Net Movement"
      value={stats.netMovement}
      icon={ArrowLeftRight}
      description="Click to view breakdown"
      onClick={() => setShowBreakdown(prev => !prev)}
    />

    <StatCard
      title="Assigned Assets"
      value={stats.assignedStock}
      icon={ClipboardList}
      description="Currently assigned"
    />

    <StatCard
      title="Expended Assets"
      value={stats.expendedStock}
      icon={PackageMinus}
      description="Expended during selected period"
    />

  </div>
)}

    {/* Net Movement Breakdown */}
{stats && showBreakdown && (
  <div className="bg-white border border-[#e8e8e1] rounded-xl p-5 shadow-sm">

    <h3 className="text-lg font-semibold text-[#292e29] mb-4">
      Net Movement Breakdown
    </h3>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

      <div className="bg-[#f6f5f0] rounded-lg p-4">
        <p className="text-sm text-[#777d73]">Purchases</p>
        <p className="text-xl font-semibold text-[#292e29] mt-2">
          +{stats.purchases}
        </p>
      </div>

      <div className="bg-[#f6f5f0] rounded-lg p-4">
        <p className="text-sm text-[#777d73]">Transfers In</p>
        <p className="text-xl font-semibold text-[#292e29] mt-2">
          +{stats.transfersIn}
        </p>
      </div>

      <div className="bg-[#f6f5f0] rounded-lg p-4">
        <p className="text-sm text-[#777d73]">Transfers Out</p>
        <p className="text-xl font-semibold text-[#292e29] mt-2">
          -{stats.transfersOut}
        </p>
      </div>

    </div>
  </div>
)}

    {/*stock distribution*/}
    {stats && <StockDistribution stats={stats} />}
    {/*recent Activity*/}
    <RecentActivity />

  </div>
)
}

export default DashBoard