import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Package,
} from 'lucide-react'

function AssignmentSummary({ assignments }) {
  const totalAssignments = assignments.length

  const activeAssignments = assignments.filter(
    (item) => item.status === 'ACTIVE'
  ).length

  const partiallyReturned = assignments.filter(
    (item) => item.status === 'PARTIALLY_RETURNED'
  ).length

  const outstandingUnits = assignments.reduce(
    (total, item) =>
      total + (item.quantity - item.quantityReturned),
    0
  )

  const summaryCards = [
    {
      title: 'Total Assignments',
      value: totalAssignments,
      icon: ClipboardList,
    },
    {
      title: 'Active Assignments',
      value: activeAssignments,
      icon: Clock,
    },
    {
      title: 'Partially Returned',
      value: partiallyReturned,
      icon: CheckCircle2,
    },
    {
      title: 'Outstanding Units',
      value: outstandingUnits,
      icon: Package,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map((card) => {
        const Icon = card.icon

        return (
          <div
            key={card.title}
            className="rounded-xl border border-[#e8e8e1] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#777d73]">
                {card.title}
              </p>

              <div className="rounded-lg bg-[#e9ede5] p-2">
                <Icon
                  size={19}
                  className="text-[#68745b]"
                />
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-semibold text-[#292f29]">
              {card.value}
            </h2>
          </div>
        )
      })}
    </div>
  )
}

export default AssignmentSummary