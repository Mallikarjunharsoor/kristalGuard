import { X, ClipboardList, Package, MapPin, User } from 'lucide-react'

function AssignmentDetails({ assignment, onClose }) {
  if (!assignment) return null

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString('en-IN')
      : 'N/A'
  }

  const outstandingQuantity =
    assignment.quantity - assignment.quantityReturned

  const getStatusStyle = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-[#e9ede5] text-[#68745b]'

      case 'PARTIALLY_RETURNED':
        return 'bg-amber-50 text-amber-700'

      case 'RETURNED':
        return 'bg-green-50 text-green-700'

      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-[#e8e8e1] bg-white px-6 py-4">

          <div>
            <h2 className="text-lg font-semibold text-[#292f29]">
              Assignment Details
            </h2>

            <p className="mt-1 text-sm text-[#777d73]">
              {assignment.referenceNumber}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#777d73] hover:bg-[#f6f5f0]"
          >
            <X size={20} />
          </button>

        </div>

        <div className="space-y-6 p-6">

          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#777d73]">
              Assignment Status
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                assignment.status
              )}`}
            >
              {assignment.status.replaceAll('_', ' ')}
            </span>
          </div>

          {/* Asset Information */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Package size={18} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292f29]">
                Asset Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg bg-[#f8f8f4] p-4 sm:grid-cols-2">

              <div>
                <p className="text-xs text-[#777d73]">Asset Name</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.asset?.name || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Asset Code</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.asset?.assetCode || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Category</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.asset?.category || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Unit</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.asset?.unit || 'N/A'}
                </p>
              </div>

            </div>
          </section>

          {/* Assignment Information */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <ClipboardList size={18} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292f29]">
                Assignment Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg bg-[#f8f8f4] p-4 sm:grid-cols-2">

              <div>
                <p className="text-xs text-[#777d73]">Assigned To</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.assignedTo}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Assigned By</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.assignedBy?.name || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Assigned Quantity</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.quantity}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Returned Quantity</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {assignment.quantityReturned}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Outstanding Quantity</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {outstandingQuantity}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Assignment Date</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {formatDate(assignment.assignmentDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#777d73]">Expected Return Date</p>
                <p className="mt-1 text-sm font-medium text-[#292f29]">
                  {formatDate(assignment.expectedReturnDate)}
                </p>
              </div>

            </div>
          </section>

          {/* Base Information */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-[#68745b]" />

              <h3 className="font-semibold text-[#292f29]">
                Base Information
              </h3>
            </div>

            <div className="rounded-lg bg-[#f8f8f4] p-4">

              <p className="text-sm font-medium text-[#292f29]">
                {assignment.base?.name || 'N/A'}
              </p>

              <p className="mt-1 text-sm text-[#777d73]">
                {assignment.base?.code || 'N/A'}
              </p>

              <p className="mt-1 text-sm text-[#777d73]">
                {assignment.base?.location || 'N/A'}
              </p>

            </div>
          </section>

          {/* Purpose */}
          <section>
            <h3 className="mb-2 font-semibold text-[#292f29]">
              Purpose
            </h3>

            <p className="rounded-lg bg-[#f8f8f4] p-4 text-sm text-[#555c52]">
              {assignment.purpose || 'No purpose specified.'}
            </p>
          </section>

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#e8e8e1] px-6 py-4">

          <button
            onClick={onClose}
            className="rounded-lg bg-[#68745b] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#56614b]"
          >
            Close
          </button>

        </div>

      </div>
    </div>
  )
}

export default AssignmentDetails