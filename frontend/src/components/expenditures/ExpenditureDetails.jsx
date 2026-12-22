import { X, PackageMinus, MapPin, User } from 'lucide-react'

function ExpenditureDetails({ expenditure, onClose }) {
  if (!expenditure) return null

  const formattedDate = new Date(
    expenditure.expenditureDate
  ).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e8e8e1] p-5">

          <div>
            <h2 className="text-xl font-semibold text-[#292e29]">
              Expenditure Details
            </h2>

            <p className="mt-1 text-sm text-[#777d73]">
              {expenditure.referenceNumber}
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

          {/* Expenditure Information */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <PackageMinus size={19} className="text-[#68745b]" />
              <h3 className="font-semibold text-[#292e29]">
                Expenditure Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail label="Reference Number" value={expenditure.referenceNumber} />

              <Detail label="Quantity Expended" value={`${expenditure.quantity} ${expenditure.asset?.unit || ''}`} />

              <Detail label="Expenditure Date" value={formattedDate} />

              <Detail label="Reason" value={expenditure.reason} />

            </div>
          </section>

          {/* Asset Information */}
          <section className="border-t border-[#e8e8e1] pt-5">

            <h3 className="mb-4 font-semibold text-[#292e29]">
              Asset Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Detail label="Asset Name" value={expenditure.asset?.name} />

              <Detail label="Asset Code" value={expenditure.asset?.assetCode} />

              <Detail label="Category" value={expenditure.asset?.category} />

              <Detail label="Unit" value={expenditure.asset?.unit} />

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

              <Detail label="Base Name" value={expenditure.base?.name} />

              <Detail label="Base Code" value={expenditure.base?.code} />

              <Detail label="Location" value={expenditure.base?.location} />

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

              <Detail label="Name" value={expenditure.recordedBy?.name} />

              <Detail label="Role" value={expenditure.recordedBy?.role} />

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

export default ExpenditureDetails