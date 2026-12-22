import { useState } from 'react'
import { Eye } from 'lucide-react'
import PurchaseDetails from './PurchaseDetails'

function PurchaseTable({ purchases, loading, error }) {
    const [selectedPurchase, setSelectedPurchase] = useState(null)
  return (
    <div className="bg-white rounded-xl border border-[#e8e8e1] overflow-hidden">

      <div className="p-5 border-b border-[#e8e8e1]">
        <h3 className="text-lg font-semibold text-[#292e29]">
          Purchase Records
        </h3>
        <p className="text-sm text-[#777d73] mt-1">
          All recorded asset procurement transactions.
        </p>
      </div>

      {loading && (
        <p className="p-6 text-sm text-[#777d73]">
          Loading purchases...
        </p>
      )}

      {error && (
        <p className="p-6 text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && purchases.length === 0 && (
        <p className="p-6 text-sm text-[#777d73]">
          No purchase records found.
        </p>
      )}

      {!loading && !error && purchases.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm text-left">
            <thead className="bg-[#f8f8f4] text-[#777d73]">
              <tr>
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Asset</th>
                <th className="px-5 py-4">Base</th>
                <th className="px-5 py-4">Supplier</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Unit Cost</th>
                <th className="px-5 py-4">Total Cost</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#e8e8e1]">
              {purchases.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-[#fafaf7]">
                  <td className="px-5 py-4 font-medium text-[#68745b]">
                    {purchase.referenceNumber}
                  </td>
                  <td className="px-5 py-4 text-[#292e29]">
                    {purchase.asset?.name || 'N/A'}
                  </td>
                  <td className="px-5 py-4 text-[#777d73]">
                    {purchase.base?.name || 'N/A'}
                  </td>
                  <td className="px-5 py-4 text-[#777d73]">
                    {purchase.supplier}
                  </td>
                  <td className="px-5 py-4 text-[#292e29]">
                    {purchase.quantity}
                  </td>
                  <td className="px-5 py-4 text-[#292e29]">
                    ₹{Number(purchase.unitCost).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4 font-medium text-[#292e29]">
                    ₹{Number(purchase.totalCost).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4 text-[#777d73]">
                    {new Date(purchase.purchaseDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => setSelectedPurchase(purchase)} className="inline-flex items-center gap-2 rounded-lg border border-[#e8e8e1] px-3 py-2 text-xs font-medium text-[#68745b] transition hover:bg-[#e9ede5]" >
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
      {selectedPurchase && (
  <PurchaseDetails
    purchase={selectedPurchase}
    onClose={() => setSelectedPurchase(null)} />
)}
    </div>
  )
}

export default PurchaseTable