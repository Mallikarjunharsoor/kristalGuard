import { useState } from 'react'
import { Eye } from 'lucide-react'
import ExpenditureDetails from './ExpenditureDetails'

function ExpenditureTable({ expenditures, loading, error }) {
  const [selectedExpenditure, setSelectedExpenditure] = useState(null)

  return (
    <div className="bg-white rounded-xl border border-[#e8e8e1] overflow-hidden">

      <div className="p-5 border-b border-[#e8e8e1]">
        <h3 className="text-lg font-semibold text-[#292e29]">
          Expenditure Records
        </h3>

        <p className="text-sm text-[#777d73] mt-1">
          All recorded asset expenditure transactions.
        </p>
      </div>

      {loading && (
        <p className="p-6 text-sm text-[#777d73]">
          Loading expenditures...
        </p>
      )}

      {error && (
        <p className="p-6 text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && expenditures.length === 0 && (
        <p className="p-6 text-sm text-[#777d73]">
          No expenditure records found.
        </p>
      )}

      {!loading && !error && expenditures.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm text-left">

            <thead className="bg-[#f8f8f4] text-[#777d73]">
              <tr>
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Asset</th>
                <th className="px-5 py-4">Base</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Reason</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Recorded By</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#e8e8e1]">

              {expenditures.map((expenditure) => (
                <tr
                  key={expenditure.id}
                  className="hover:bg-[#fafaf7]"
                >

                  <td className="px-5 py-4 font-medium text-[#68745b]">
                    {expenditure.referenceNumber}
                  </td>

                  <td className="px-5 py-4 text-[#292e29]">
                    <p className="font-medium">
                      {expenditure.asset?.name || 'N/A'}
                    </p>
                    <p className="text-xs text-[#777d73] mt-1">
                      {expenditure.asset?.assetCode || 'N/A'}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {expenditure.base?.name || 'N/A'}
                  </td>

                  <td className="px-5 py-4 font-medium text-[#292e29]">
                    {expenditure.quantity}
                  </td>

                  <td className="px-5 py-4 text-[#777d73] max-w-[220px] truncate">
                    {expenditure.reason}
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {new Date(expenditure.expenditureDate).toLocaleDateString('en-IN', {timeZone: 'Asia/Kolkata',})}
                  </td>

                  <td className="px-5 py-4 text-[#777d73]">
                    {expenditure.recordedBy?.name || 'N/A'}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedExpenditure(expenditure)}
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

      {selectedExpenditure && (
        <ExpenditureDetails
          expenditure={selectedExpenditure}
          onClose={() => setSelectedExpenditure(null)}
        />
      )}

    </div>
  )
}

export default ExpenditureTable