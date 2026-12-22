import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const COLORS = ['#68745b', '#c5cbbd']

function StockDistribution({ stats }) {
  const data = [
    {
      name: 'Available Stock',
      value: stats.availableStock,
    },
    {
      name: 'Assigned Stock',
      value: stats.assignedStock,
    },
  ]

  const currentStock = stats.availableStock + stats.assignedStock

  const availablePercentage = currentStock
    ? Math.round((stats.availableStock / currentStock) * 100)
    : 0

  return (
    <div className="bg-white rounded-xl border border-[#e8e8e1] p-6 shadow-sm">

      <div className="mb-5">
        <h3 className="text-base font-semibold text-[#292e29]">
          Stock Distribution
        </h3>
        <p className="text-sm text-[#777d73] mt-1">
          Distribution of stock at the end of the selected period
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">

        {/* Donut Chart */}
        <div className="w-full sm:w-1/2 h-56 relative">

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={4}
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-2xl font-semibold text-[#292e29]">
              {currentStock}
            </p>
            <p className="text-xs text-[#777d73]">
              Closing Stock
            </p>
          </div>

        </div>

        {/* Distribution Details */}
        <div className="w-full sm:w-1/2 space-y-5">

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-[#777d73]">
                Available Stock
              </span>
              <span className="text-sm font-semibold text-[#292e29]">
                {stats.availableStock}
              </span>
            </div>

            <div className="w-full h-2 bg-[#f0f0eb] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#68745b] rounded-full"
                style={{ width: `${availablePercentage}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-[#777d73]">
                Assigned Stock
              </span>
              <span className="text-sm font-semibold text-[#292e29]">
                {stats.assignedStock}
              </span>
            </div>

            <div className="w-full h-2 bg-[#f0f0eb] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#c5cbbd] rounded-full"
                style={{
                  width: `${currentStock ? (stats.assignedStock / currentStock) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#e8e8e1]">
            <p className="text-xs text-[#777d73]">
              Expended during selected period
            </p>
            <p className="text-lg font-semibold text-[#bd5d55] mt-1">
              {stats.expendedStock}
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}

export default StockDistribution