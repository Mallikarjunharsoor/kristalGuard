import { X, ArrowLeftRight, MapPin, User, CalendarDays, Package } from 'lucide-react'

function TransferDetails({ transfer, onClose }) {
  if (!transfer) return null

  const details = [
    {
      label: 'Reference Number',
      value: transfer.referenceNumber,
    },
    {
      label: 'Asset Name',
      value: transfer.asset?.name,
    },
    {
      label: 'Asset Code',
      value: transfer.asset?.assetCode,
    },
    {
      label: 'Source Base',
      value: transfer.sourceBase?.name,
    },
    {
      label: 'Source Location',
      value: transfer.sourceBase?.location,
    },
    {
      label: 'Destination Base',
      value: transfer.destinationBase?.name,
    },
    {
      label: 'Destination Location',
      value: transfer.destinationBase?.location,
    },
    {
      label: 'Quantity Transferred',
      value: transfer.quantity,
    },
    {
      label: 'Transfer Date',
      value: new Date(transfer.transferDate).toLocaleDateString('en-IN'),
    },
    {
      label: 'Status',
      value: transfer.status,
    },
    {
      label: 'Initiated By',
      value: transfer.initiatedBy?.name || 'N/A',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b border-[#e8e8e1] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#e9ede5] p-3 text-[#68745b]">
              <ArrowLeftRight size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#292f29]">
                Transfer Details
              </h2>
              <p className="text-sm text-[#777d73]">
                Complete transfer information
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#777d73] transition hover:bg-[#f6f5f0]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
          {details.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#e8e8e1] bg-[#fafaf8] p-4"
            >
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-[#777d73]">
                {item.label}
              </p>

              <p className="break-words text-sm font-semibold text-[#292f29]">
                {item.value ?? 'N/A'}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-[#e8e8e1] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#68745b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#56624b]"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}

export default TransferDetails