import { useState } from 'react'
import { Eye } from 'lucide-react'
import StockMovementDetails from './StockMovementDetails'

function StockMovementTable({ movements, loading, error }) {
  const [selectedMovement, setSelectedMovement] = useState(null)

  const getMovementStyle = (type) => {
    if (type === 'PURCHASE' || type === 'TRANSFER_IN' || type === 'RETURN') {
      return 'bg-[#e9ede5] text-[#526448]'
    }

    if (type === 'TRANSFER_OUT' || type === 'EXPENDITURE') {
      return 'bg-red-50 text-red-700'
    }

    return 'bg-amber-50 text-amber-700'
  }

  const formatMovementType = (type) =>
    type?.replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())

  return (
    <div className="bg-white rounded-xl border border-[#e8e8e1] overflow-hidden">

      <div className="p-5 border-b border-[#e8e8e1]">
        <h3 className="text-lg font-semibold text-[#292e29]">
          Stock Movement Records
        </h3>

        <p className="text-sm text-[#777d73] mt-1">
          Track all asset stock movements across military bases.
        </p>
      </div>

      {loading && (
        <p className="p-6 text-sm text-[#777d73]">
          Loading stock movements...
        </p>
      )}

      {error && (
        <p className="p-6 text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && movements.length === 0 && (
        <p className="p-6 text-sm text-[#777d73]">
          No stock movements found.
        </p>
      )}

      {!loading && !error && movements.length > 0 && (
        <div className="overflow-x-auto">

          <table className="w-full min-w-[1000px] text-sm text-left">

            <thead className="bg-[#f8f8f4] text-[#777d73]">
              <tr>
                <th className="px-5 py-4">Movement ID</th>
                <th className="px-5 py-4">Asset</th>
                <th className="px-5 py-4">Base</th>
                <th className="px-5 py-4">Movement Type</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Recorded By</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#e8e8e1]">

              {movements.map((movement) => (
                <tr
                  key={movement.id}
                  className="hover:bg-[#fafaf7]"
                >

                  <td className="px-5 py-4 font-medium text-[#68745b]">
                    {movement.id.slice(0, 8)}
                  </td>

                  <td className="px-5 py-4 text-[#292e29]">
                    <p className="font-medium">
                      {movement.asset?.name || 'N/A'}
                    </p>

                    <p className="text-xs text-[#777d73] mt-1">
                      {movement.asset?.assetCode || 'N/A'}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {movement.base?.name || 'N/A'}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${getMovementStyle(movement.movementType)}`}>
                      {formatMovementType(movement.movementType)}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-medium text-[#292e29]">
                    {movement.quantity}
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {new Date(movement.createdAt).toLocaleDateString('en-IN')}
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {movement.recordedBy?.name || 'N/A'}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedMovement(movement)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#e8e8e1] px-3 py-2 text-xs font-medium text-[#68745b] transition hover:bg-[#e9ede5]"
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>
      )}

      {selectedMovement && (
        <StockMovementDetails
          movement={selectedMovement}
          onClose={() => setSelectedMovement(null)}
        />
      )}

    </div>
  )
}

export default StockMovementTable