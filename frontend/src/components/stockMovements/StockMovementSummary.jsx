import StatCard from '../common/StatCard'
import {
  Activity,
  ShoppingCart,
  ArrowLeftRight,
  ClipboardList,
} from 'lucide-react'

function StockMovementSummary({
  totalMovements,
  purchaseMovements,
  transferMovements,
  assignmentMovements,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

      <StatCard
        title="Total Movements"
        value={totalMovements}
        icon={Activity}
        description="All stock transactions"
      />

      <StatCard
        title="Purchase Movements"
        value={purchaseMovements}
        icon={ShoppingCart}
        description="Stock received through purchases"
      />

      <StatCard
        title="Transfer Movements"
        value={transferMovements}
        icon={ArrowLeftRight}
        description="Incoming and outgoing transfers"
      />

      <StatCard
        title="Assignment Movements"
        value={assignmentMovements}
        icon={ClipboardList}
        description="Stock assigned to personnel"
      />

    </div>
  )
}

export default StockMovementSummary