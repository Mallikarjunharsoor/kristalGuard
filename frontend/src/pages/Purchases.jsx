import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import PurchaseSummary from '../components/purchases/PurchaseSummary'
import PurchaseTable from '../components/purchases/PurchaseTable'
import PurchaseForm from '../components/purchases/PurchaseForm'

function Purchases() {
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showPurchaseForm, setShowPurchaseForm] = useState(false)

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedBase, setSelectedBase] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const itemsPerPage = 5
  
  const fetchPurchases = useCallback(async () => {
  try {
    setLoading(true)
    setError('')

    const response = await api.get('/purchases')
    setPurchases(response.data.purchases)
  } catch (err) {
    setError(
      err.response?.data?.message || 'Failed to fetch purchases'
    )
  } finally {
    setLoading(false)
  }
}, [])

  // Fetch purchases
  useEffect(() => {
  fetchPurchases()
}, [fetchPurchases])


  // Date validation
  const invalidDateRange =
    startDate && endDate && startDate > endDate

  // Filter purchases
  const filteredPurchases = invalidDateRange
    ? []
    : purchases.filter((purchase) => {
        const searchTerm = search.toLowerCase()

        const matchesSearch =
          purchase.referenceNumber?.toLowerCase().includes(searchTerm) ||
          purchase.asset?.name?.toLowerCase().includes(searchTerm) ||
          purchase.supplier?.toLowerCase().includes(searchTerm) ||
          purchase.base?.name?.toLowerCase().includes(searchTerm)

        const matchesBase =
          selectedBase === 'all' || purchase.baseId === selectedBase

        const purchaseDate = purchase.purchaseDate.split('T')[0]

        const matchesStartDate =
          !startDate || purchaseDate >= startDate

        const matchesEndDate =
          !endDate || purchaseDate <= endDate

        return (
          matchesSearch &&
          matchesBase &&
          matchesStartDate &&
          matchesEndDate
        )
      })

      const totalPurchases = filteredPurchases.length

const totalUnits = filteredPurchases.reduce(
  (total, purchase) => total + purchase.quantity,
  0
)

const totalValue = filteredPurchases.reduce(
  (total, purchase) => total + Number(purchase.totalCost),
  0
)

  // Pagination calculations
  const totalPages = Math.ceil(
    filteredPurchases.length / itemsPerPage
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const paginatedPurchases = filteredPurchases.slice(
    startIndex,
    startIndex + itemsPerPage
  )

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [search, selectedBase, startDate, endDate])

  // Clear all filters
  const clearFilters = () => {
    setSearch('')
    setSelectedBase('all')
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#292e29]">
            Purchases
          </h2>

          <p className="text-sm text-[#777d73] mt-1">
            Manage and monitor asset procurement activities.
          </p>
        </div>

        <button onClick={() => setShowPurchaseForm(true)} className="bg-[#68745b] hover:bg-[#56624b] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors" >
            + Add Purchase
        </button>
      </div>

      {/* Purchase Summary */}
      <PurchaseSummary
        totalPurchases={totalPurchases}
        totalUnits={totalUnits}
        totalValue={totalValue}
      />

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-[#e8e8e1] p-5">

        <div className="flex flex-col lg:flex-row gap-4">

          {/* Search */}
          <input
            type="text"
            placeholder="Search reference, asset or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#68745b]"
          />

          {/* Base Filter */}
          <select
            value={selectedBase}
            onChange={(e) => setSelectedBase(e.target.value)}
            className="border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#68745b]"
          >
            <option value="all">All Bases</option>

            {[...new Map(
              purchases.map((purchase) => [
                purchase.baseId,
                purchase.base
              ])
            ).entries()].map(([id, base]) => (
              <option key={id} value={id}>
                {base?.name}
              </option>
            ))}
          </select>

          {/* Start Date */}
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#68745b]"
          />

          {/* End Date */}
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#68745b]"
          />

          {/* Clear Filters */}
          <button
            onClick={clearFilters}
            className="px-4 py-2.5 text-sm font-medium text-[#68745b] hover:bg-[#f6f5f0] rounded-lg"
          >
            Clear Filters
          </button>

        </div>

        {invalidDateRange && (
          <p className="text-sm text-red-600 mt-3">
            End date cannot be earlier than start date.
          </p>
        )}

      </div>

      {/* Purchase Table */}
      <PurchaseTable
        purchases={paginatedPurchases}
        loading={loading}
        error={error}
      />

      {/* Pagination */}
      {!loading && !error && totalPages > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

          <p className="text-sm text-[#777d73]">
            Showing {startIndex + 1}–
            {Math.min(
              startIndex + itemsPerPage,
              filteredPurchases.length
            )}
            {' '}of {filteredPurchases.length} purchases
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-4 py-2 border border-[#e8e8e1] rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f6f5f0]"
            >
              Previous
            </button>

            <span className="text-sm text-[#292e29] px-2">
              {currentPage} / {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-4 py-2 border border-[#e8e8e1] rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f6f5f0]"
            >
              Next
            </button>

          </div>
        </div>
      )}
        {showPurchaseForm && (
            <PurchaseForm onClose={() => setShowPurchaseForm(false)} onSuccess={fetchPurchases} />
)}
    </div>
  )
}

export default Purchases