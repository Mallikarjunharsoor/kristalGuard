import { TrendingUp } from 'lucide-react'

function StatCard({ title, value, icon: Icon, description, trend, onClick }) {
  return (
    <div
  onClick={onClick}
  onKeyDown={(e) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      onClick()
    }
  }}
  role={onClick ? 'button' : undefined}
  tabIndex={onClick ? 0 : undefined}
  className={`bg-white rounded-xl border border-[#e8e8e1] p-5 shadow-sm ${
    onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
  }`}
>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#777d73]">{title}</p>
          <h2 className="text-2xl font-semibold text-[#292e29] mt-2">
            {value}
          </h2>
        </div>

        <div className="w-11 h-11 rounded-xl bg-[#e9ede5] flex items-center justify-center text-[#68745b]">
          {Icon && <Icon size={22} strokeWidth={1.8} />}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4">
        {trend && (
          <span className="flex items-center text-xs font-medium text-[#4d8062]">
            <TrendingUp size={14} className="mr-1" />
            {trend}
          </span>
        )}

        {description && (
          <span className="text-xs text-[#777d73]">{description}</span>
        )}
      </div>
    </div>
  )
}

export default StatCard