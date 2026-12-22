import StatCard from '../common/StatCard'
import {
  ShoppingCart,
  PackageCheck,
  IndianRupee,
} from 'lucide-react'


function PurchaseSummary({
  totalPurchases,
  totalUnits,
  totalValue,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

      <StatCard
        title="Total Purchases"
        value={totalPurchases}
        icon={ShoppingCart}
        description="Recorded transactions"
      />

      <StatCard
        title="Total Units Purchased"
        value={totalUnits.toLocaleString('en-IN')}
        icon={PackageCheck}
        description="Across all purchase records"
      />

      <StatCard
        title="Total Purchase Value"
        value={`₹${totalValue.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        icon={IndianRupee}
        description="Total procurement expenditure"
      />

    </div>
  )
}

export default PurchaseSummary