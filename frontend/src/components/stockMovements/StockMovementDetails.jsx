import {
  X,
  Activity,
  Package,
  MapPin,
  User,
  CalendarDays,
  FileText,
} from 'lucide-react'

function StockMovementDetails({ movement, onClose }) {
  if (!movement) return null

  const formattedDate = new Date(
    movement.createdAt
  ).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const movementLabel = movement.movementType
    ?.replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e8e8e1] p-5">

          <div>
            <h2 className="text-xl font-semibold text-[#292e29]">
              Stock Movement Details
            </h2>

            <p className="mt-1 text-sm text-[#777d73]">
              Movement ID: {movement.id.slice(0, 8)}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#777d73] hover:bg-[#f6f5f0]"
          >
            <X size={20} />
          </button>

        </div>

        <div className="space-y-6 p-5">

          {/* Movement Information */}
          <section>

            <div className="mb-4 flex items-center gap-2">
              <Activity size={19} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292e29]">
                Movement Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail
                label="Movement Type"
                value={movementLabel}
              />

              <Detail
                label="Quantity"
                value={`${movement.quantity} ${movement.asset?.unit || ''}`}
              />

              <Detail
                label="Reference ID"
                value={movement.referenceId}
              />

              <Detail
                label="Movement Date"
                value={formattedDate}
              />

              <Detail
                label="Notes"
                value={movement.notes}
              />

            </div>
          </section>

          {/* Asset Information */}
          <section className="border-t border-[#e8e8e1] pt-5">

            <div className="mb-4 flex items-center gap-2">
              <Package size={19} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292e29]">
                Asset Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail label="Asset Name" value={movement.asset?.name} />

              <Detail label="Asset Code" value={movement.asset?.assetCode} />

              <Detail label="Category" value={movement.asset?.category} />

              <Detail label="Unit" value={movement.asset?.unit} />

            </div>
          </section>

          {/* Base Information */}
          <section className="border-t border-[#e8e8e1] pt-5">

            <div className="mb-4 flex items-center gap-2">
              <MapPin size={19} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292e29]">
                Base Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail label="Base Name" value={movement.base?.name} />

              <Detail label="Base Code" value={movement.base?.code} />

              <Detail label="Location" value={movement.base?.location} />

            </div>
          </section>

          {/* Recorded By */}
          <section className="border-t border-[#e8e8e1] pt-5">

            <div className="mb-4 flex items-center gap-2">
              <User size={19} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292e29]">
                Recorded By
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail label="Name" value={movement.recordedBy?.name} />

              <Detail label="Role" value={movement.recordedBy?.role} />

              <Detail label="Email" value={movement.recordedBy?.email} />

            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#e8e8e1] p-5">

          <button
            onClick={onClose}
            className="rounded-lg bg-[#68745b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#56634b]"
          >
            Close
          </button>

        </div>

      </div>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-[#777d73]">
        {label}
      </p>

      <p className="text-sm font-medium text-[#292e29] break-words">
        {value || 'N/A'}
      </p>
    </div>
  )
}

export default StockMovementDetails