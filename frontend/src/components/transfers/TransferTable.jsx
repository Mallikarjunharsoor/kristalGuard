import { Eye } from 'lucide-react'
import { useState } from 'react'
import TransferDetails from './TransferDetails'


function TransferTable({ transfers }) {
  const [selectedTransfer, setSelectedTransfer] = useState(null)

  return (
    <div className="overflow-hidden rounded-xl border border-[#e8e8e1] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left">
          <thead className="border-b border-[#e8e8e1] bg-[#f8f8f4]">
            <tr className="text-xs font-semibold uppercase tracking-wide text-[#777d73]">
              <th className="px-5 py-4">Reference</th>
              <th className="px-5 py-4">Asset</th>
              <th className="px-5 py-4">Source Base</th>
              <th className="px-5 py-4">Destination Base</th>
              <th className="px-5 py-4">Quantity</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#e8e8e1]">
            {transfers.map((transfer) => (
              <tr
                key={transfer.id}
                className="text-sm text-[#292f29] hover:bg-[#fafaf7]"
              >
                <td className="px-5 py-4 font-medium">
                  {transfer.referenceNumber}
                </td>

                <td className="px-5 py-4">
                  {transfer.asset.name}
                </td>

                <td className="px-5 py-4">
                  {transfer.sourceBase.name}
                </td>

                <td className="px-5 py-4">
                  {transfer.destinationBase.name}
                </td>

                <td className="px-5 py-4">
                  {transfer.quantity}
                </td>

                <td className="px-5 py-4">
                  {new Date(transfer.transferDate).toLocaleDateString('en-IN')}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-[#e9ede5] px-3 py-1 text-xs font-medium text-[#68745b]">
                    {transfer.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => setSelectedTransfer(transfer)}
                    className="rounded-lg p-2 text-[#68745b] hover:bg-[#e9ede5]"
                    title="View transfer details"
                  >
                    <Eye size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedTransfer && (<TransferDetails transfer={selectedTransfer} onClose={() => setSelectedTransfer(null)} />)}
    </div>
  )
}

export default TransferTable