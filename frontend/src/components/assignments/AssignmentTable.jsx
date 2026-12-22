import { Eye } from 'lucide-react'

function AssignmentTable({ assignments, onView }) {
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

  if (assignments.length === 0) {
    return (
      <div className="rounded-xl border border-[#e8e8e1] bg-white p-8 text-center">
        <p className="text-sm text-[#777d73]">
          No assignments available.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#e8e8e1] bg-white shadow-sm">

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left">

          <thead className="bg-[#f8f8f4]">
            <tr className="text-xs uppercase tracking-wide text-[#777d73]">
              <th className="px-5 py-4">Reference</th>
              <th className="px-5 py-4">Asset</th>
              <th className="px-5 py-4">Assigned To</th>
              <th className="px-5 py-4">Base</th>
              <th className="px-5 py-4">Quantity</th>
              <th className="px-5 py-4">Returned</th>
              <th className="px-5 py-4">Due Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#e8e8e1]">

            {assignments.map((assignment) => (
              <tr
                key={assignment.id}
                className="text-sm text-[#292f29] transition hover:bg-[#fafaf7]"
              >

                <td className="px-5 py-4 font-medium">
                  {assignment.referenceNumber}
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium">
                    {assignment.asset?.name || 'N/A'}
                  </p>

                  <p className="mt-1 text-xs text-[#777d73]">
                    {assignment.asset?.assetCode || ''}
                  </p>
                </td>

                <td className="px-5 py-4">
                  {assignment.assignedTo}
                </td>

                <td className="px-5 py-4">
                  {assignment.base?.name || 'N/A'}
                </td>

                <td className="px-5 py-4">
                  {assignment.quantity}
                </td>

                <td className="px-5 py-4">
                  {assignment.quantityReturned}
                </td>

                <td className="px-5 py-4">
                  {new Date(
                    assignment.expectedReturnDate
                  ).toLocaleDateString('en-IN')}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                      assignment.status
                    )}`}
                  >
                    {assignment.status.replaceAll('_', ' ')}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => onView?.(assignment)}
                    title="View assignment details"
                    className="rounded-lg p-2 text-[#68745b] transition hover:bg-[#e9ede5]"
                  >
                    <Eye size={18} />
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>
      </div>

    </div>
  )
}

export default AssignmentTable