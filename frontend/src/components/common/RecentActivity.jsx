import { useEffect, useState } from 'react'
import {
  ShoppingCart,
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardList,
  RotateCcw,
  PackageMinus,
  Activity
} from 'lucide-react'

import api from '../../services/api'

function RecentActivity() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
  const fetchActivities = async () => {
    try {
      const response = await api.get('/dashboard/recent-activities')
      const latestActivities = response.data.activities || []
      setActivities(latestActivities)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load recent activities'
      )
    } finally {
      setLoading(false)
    }
  }
  fetchActivities()}, [])

const activityConfig = {
  PURCHASE: {
    label: 'Purchase',
    icon: ShoppingCart,
    color: 'text-[#4d8062]',
    background: 'bg-[#e9ede5]',
  },
  TRANSFER_IN: {
    label: 'Transfer Received',
    icon: ArrowDownLeft,
    color: 'text-[#4d8062]',
    background: 'bg-[#e9ede5]',
  },
  TRANSFER_OUT: {
    label: 'Transfer Sent',
    icon: ArrowUpRight,
    color: 'text-[#c28b42]',
    background: 'bg-amber-50',
  },
  ASSIGNMENT: {
    label: 'Assignment',
    icon: ClipboardList,
    color: 'text-[#68745b]',
    background: 'bg-[#e9ede5]',
  },
  RETURN: {
    label: 'Return',
    icon: RotateCcw,
    color: 'text-[#68745b]',
    background: 'bg-[#e9ede5]',
  },
  EXPENDITURE: {
    label: 'Expenditure',
    icon: PackageMinus,
    color: 'text-[#bd5d55]',
    background: 'bg-red-50',
  },
}
    return (
  <div className="bg-white rounded-xl border border-[#e8e8e1] shadow-sm overflow-hidden">

    {/* Header */}
    <div className="flex items-center justify-between px-6 py-5 border-b border-[#e8e8e1]">

      <div>
        <h3 className="text-base font-semibold text-[#292e29]">
          Recent Activity
        </h3>

        <p className="text-sm text-[#777d73] mt-1">
          Latest stock movements across your bases
        </p>
      </div>

      <div className="w-10 h-10 rounded-xl bg-[#e9ede5] flex items-center justify-center text-[#68745b]">
        <Activity size={20} />
      </div>

    </div>

    {/* Loading State */}
    {loading && (
      <div className="p-8 text-center text-sm text-[#777d73]">
        Loading recent activities...
      </div>
    )}

    {/* Error State */}
    {error && (
      <div className="p-6 text-sm text-[#bd5d55]">
        {error}
      </div>
    )}

    {/* Empty State */}
    {!loading && !error && activities.length === 0 && (
      <div className="py-12 text-center">

        <Activity
          size={30}
          className="mx-auto text-[#a1a59d]"
        />

        <p className="text-sm font-medium text-[#292e29] mt-3">
          No recent activities
        </p>

        <p className="text-xs text-[#777d73] mt-1">
          Stock movements will appear here.
        </p>

      </div>
    )}

    {/* Activity Table */}
    {!loading && !error && activities.length > 0 && (

      <div className="overflow-x-auto">

        <table className="w-full text-left min-w-[750px]">

          <thead className="bg-[#fafaf7]">

            <tr className="text-xs uppercase tracking-wider text-[#777d73]">

              <th className="px-6 py-4 font-medium">
                Activity
              </th>

              <th className="px-6 py-4 font-medium">
                Asset
              </th>

              <th className="px-6 py-4 font-medium">
                Base
              </th>

              <th className="px-6 py-4 font-medium">
                Quantity
              </th>

              <th className="px-6 py-4 font-medium">
                Date
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-[#e8e8e1]">

            {activities.map((item) => {

              const config = activityConfig[item.movementType] || {
                label: item.movementType,
                icon: Activity,
                color: 'text-[#777d73]',
                background: 'bg-gray-100',
              }

              const Icon = config.icon

              const isIncoming = [
                'PURCHASE',
                'TRANSFER_IN',
                'RETURN',
              ].includes(item.movementType)

              return (

                <tr
                  key={item.id}
                  className="hover:bg-[#fafaf7] transition-colors"
                >

                  {/* Activity */}
                  <td className="px-6 py-4">

                    <div className="flex items-center gap-3">

                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${config.background} ${config.color}`}>
                        <Icon size={17} />
                      </div>

                      <span className="text-sm font-medium text-[#292e29]">
                        {config.label}
                      </span>

                    </div>

                  </td>

                  {/* Asset */}
                  <td className="px-6 py-4">

                    <p className="text-sm font-medium text-[#292e29]">
                      {item.asset?.name || 'Unknown Asset'}
                    </p>

                    <p className="text-xs text-[#777d73] mt-1">
                      {item.asset?.assetCode || ''}
                    </p>

                  </td>

                  {/* Base */}
                  <td className="px-6 py-4">

                    <span className="text-sm text-[#777d73]">
                      {item.base?.name || 'Unknown Base'}
                    </span>

                  </td>

                  {/* Quantity */}
                  <td className="px-6 py-4">

                    <span className={`text-sm font-semibold ${
                      isIncoming
                        ? 'text-[#4d8062]'
                        : 'text-[#bd5d55]'
                    }`}>
                      {isIncoming ? '+' : '-'}{item.quantity}
                    </span>

                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">

                    <span className="text-sm text-[#777d73]">
                      {new Date(item.occurredAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>

                  </td>

                </tr>

              )

            })}

          </tbody>

        </table>

      </div>

    )}

  </div>
)}

export default RecentActivity;