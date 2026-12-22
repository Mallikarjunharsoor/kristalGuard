import StatCard from '../common/StatCard'
import {
  ClipboardList,
  PackageMinus,
  Building2,
  Package,
} from 'lucide-react'

function ExpenditureSummary({
  totalExpenditures,
  totalUnits,
  basesAffected,
  assetsAffected,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

      <StatCard
        title="Total Expenditures"
        value={totalExpenditures}
        icon={ClipboardList}
        description="Recorded transactions"
      />

      <StatCard
        title="Total Units Expended"
        value={totalUnits.toLocaleString('en-IN')}
        icon={PackageMinus}
        description="Total units written off"
      />

      <StatCard
        title="Bases Affected"
        value={basesAffected}
        icon={Building2}
        description="Bases with expenditures"
      />

      <StatCard
        title="Assets Affected"
        value={assetsAffected}
        icon={Package}
        description="Different assets expended"
      />

    </div>
  )
}

export default ExpenditureSummary