import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Package,
} from 'lucide-react'

function TransferSummary({ transfers }) {
  const totalTransfers = transfers.length

  const completedTransfers = transfers.filter(
    (transfer) => transfer.status === 'COMPLETED'
  ).length

  const pendingTransfers = transfers.filter(
    (transfer) => transfer.status === 'PENDING'
  ).length

  const totalUnits = transfers.reduce(
    (total, transfer) => total + transfer.quantity,
    0
  )

  const summaryCards = [
    {
      title: 'Total Transfers',
      value: totalTransfers,
      icon: ArrowLeftRight,
    },
    {
      title: 'Completed Transfers',
      value: completedTransfers,
      icon: CheckCircle2,
    },
    {
      title: 'Pending Transfers',
      value: pendingTransfers,
      icon: Clock,
    },
    {
      title: 'Total Units Transferred',
      value: totalUnits,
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
                <Icon size={19} className="text-[#68745b]" />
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

export default TransferSummary