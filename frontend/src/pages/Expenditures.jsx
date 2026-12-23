import { useEffect, useState } from 'react'
import { Search, X, Plus } from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import ExpenditureForm from '../components/expenditures/ExpenditureForm'
import ExpenditureSummary from '../components/expenditures/ExpenditureSummary'
import ExpenditureTable from '../components/expenditures/ExpenditureTable'

function Expenditures() {
  const [expenditures, setExpenditures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedBase, setSelectedBase] = useState('')
  const [selectedAsset, setSelectedAsset] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const { user } = useAuth()
  const [showExpenditureForm, setShowExpenditureForm] = useState(false)
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Fetch expenditures
  const fetchExpenditures = async () => {
  try {
    setLoading(true)
    setError('')

    const response = await api.get('/expenditures')

    setExpenditures(response.data.expenditures || [])
  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Failed to fetch expenditure records'
    )
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  fetchExpenditures()
}, [])

  // Summary calculations
  const totalExpenditures = expenditures.length

  const totalUnits = expenditures.reduce(
    (sum, expenditure) => sum + expenditure.quantity,
    0
  )

  const basesAffected = new Set(
    expenditures.map((expenditure) => expenditure.baseId)
  ).size

  const assetsAffected = new Set(
    expenditures.map((expenditure) => expenditure.assetId)
  ).size

  // Unique bases
  const uniqueBases = [
    ...new Map(
      expenditures.map((expenditure) => [
        expenditure.baseId,
        expenditure.base,
      ])
    ).values(),
  ]

  // Unique assets
  const uniqueAssets = [
    ...new Map(
      expenditures.map((expenditure) => [
        expenditure.assetId,
        expenditure.asset,
      ])
    ).values(),
  ]

  // Filter expenditures
  const filteredExpenditures = expenditures.filter((expenditure) => {
    const searchTerm = search.toLowerCase()

    const matchesSearch =
      expenditure.referenceNumber?.toLowerCase().includes(searchTerm) ||
      expenditure.asset?.name?.toLowerCase().includes(searchTerm) ||
      expenditure.asset?.assetCode?.toLowerCase().includes(searchTerm) ||
      expenditure.reason?.toLowerCase().includes(searchTerm) ||
      expenditure.base?.name?.toLowerCase().includes(searchTerm)

    const matchesBase =
      !selectedBase || expenditure.baseId === selectedBase

    const matchesAsset =
      !selectedAsset || expenditure.assetId === selectedAsset

    const expenditureDate = expenditure.expenditureDate?.slice(0, 10)

    const matchesStartDate =
      !startDate || expenditureDate >= startDate

    const matchesEndDate =
      !endDate || expenditureDate <= endDate

    return (
      matchesSearch &&
      matchesBase &&
      matchesAsset &&
      matchesStartDate &&
      matchesEndDate
    )
  })

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [search, selectedBase, selectedAsset, startDate, endDate])

  // Pagination calculations
  const totalPages = Math.ceil(
    filteredExpenditures.length / itemsPerPage
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const paginatedExpenditures = filteredExpenditures.slice(
    startIndex,
    startIndex + itemsPerPage
  )

  // Clear filters
  const clearFilters = () => {
    setSearch('')
    setSelectedBase('')
    setSelectedAsset('')
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  const hasActiveFilters =
    search || selectedBase || selectedAsset || startDate || endDate

  return (
    <div className="space-y-6">

      {/* Page Header */}
      {/* Page Header */}
<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <h1 className="text-2xl font-semibold text-[#292e29]">
      Expenditures
    </h1>

    <p className="mt-1 text-sm text-[#777d73]">
      Track and monitor asset expenditure across military bases.
    </p>
  </div>

  {(user?.role === 'ADMIN' || user?.role === 'BASE_COMMANDER') && (
    <button
      onClick={() => setShowExpenditureForm(true)}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#68745b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#566149]"
    >
      <Plus size={17} />
      Record Expenditure
    </button>
  )}
</div>

      {/* Summary Cards */}
      <ExpenditureSummary
        totalExpenditures={totalExpenditures}
        totalUnits={totalUnits}
        basesAffected={basesAffected}
        assetsAffected={assetsAffected}
      />

      {/* Filters */}
      <div className="rounded-xl border border-[#e8e8e1] bg-white p-5">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <h3 className="font-semibold text-[#292e29]">
            Filter Expenditures
          </h3>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#68745b] hover:text-[#292e29]"
            >
              <X size={15} />
              Clear Filters
            </button>
          )}

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">

          {/* Search */}
          <div className="xl:col-span-2">
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              Search
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777d73]"
              />

              <input
                type="text"
                placeholder="Search reference, asset, reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[#e8e8e1] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#68745b]"
              />
            </div>
          </div>

          {/* Base Filter */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              Base
            </label>

            <select
              value={selectedBase}
              onChange={(e) => setSelectedBase(e.target.value)}
              className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
            >
              <option value="">All Bases</option>

              {uniqueBases.map((base) => (
                <option key={base.id} value={base.id}>
                  {base.name}
                </option>
              ))}
            </select>
          </div>

          {/* Asset Filter */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              Asset
            </label>

            <select
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
            >
              <option value="">All Assets</option>

              {uniqueAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              From Date
            </label>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-[#e8e8e1] px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              To Date
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-[#e8e8e1] px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
            />
          </div>

        </div>
      </div>

      {/* Expenditure Table */}
      <ExpenditureTable
        expenditures={paginatedExpenditures}
        loading={loading}
        error={error}
      />

      {/* Pagination */}
      {!loading && !error && filteredExpenditures.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#e8e8e1] bg-white p-4">

          <p className="text-sm text-[#777d73]">
            Showing{' '}
            {startIndex + 1}–
            {Math.min(
              startIndex + itemsPerPage,
              filteredExpenditures.length
            )}{' '}
            of {filteredExpenditures.length} records
          </p>

          <div className="flex items-center gap-2">

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.max(prev - 1, 1))
              }
              disabled={currentPage === 1}
              className="rounded-lg border border-[#e8e8e1] px-3 py-2 text-sm text-[#68745b] transition hover:bg-[#e9ede5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-3 text-sm text-[#292e29]">
              {currentPage} / {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((prev) =>
                  Math.min(prev + 1, totalPages)
                )
              }
              disabled={currentPage === totalPages}
              className="rounded-lg border border-[#e8e8e1] px-3 py-2 text-sm text-[#68745b] transition hover:bg-[#e9ede5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>

          </div>
        </div>
      )}
      {showExpenditureForm && (
  <ExpenditureForm
    onClose={() => setShowExpenditureForm(false)}
    onSuccess={fetchExpenditures}
  />
)}
    </div>
  )
}

export default Expenditures