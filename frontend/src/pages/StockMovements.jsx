import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'

import api from '../services/api'
import StockMovementSummary from '../components/stockMovements/StockMovementSummary'
import StockMovementTable from '../components/stockMovements/StockMovementTable'

function StockMovements() {
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedBase, setSelectedBase] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  // Fetch stock movements
  useEffect(() => {
    const fetchMovements = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/stock-movements')

        setMovements(response.data.stockMovements || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to fetch stock movements'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMovements()
  }, [])

  // Summary calculations
  const totalMovements = movements.length

  const purchaseMovements = movements.filter(
    (movement) => movement.movementType === 'PURCHASE'
  ).length

  const transferMovements = movements.filter(
    (movement) =>
      movement.movementType === 'TRANSFER_IN' ||
      movement.movementType === 'TRANSFER_OUT'
  ).length

  const assignmentMovements = movements.filter(
    (movement) => movement.movementType === 'ASSIGNMENT'
  ).length

  // Unique bases
  const uniqueBases = [
    ...new Map(
      movements.map((movement) => [
        movement.baseId,
        movement.base,
      ])
    ).values(),
  ]

  // Filter stock movements
  const filteredMovements = movements.filter((movement) => {
    const searchTerm = search.toLowerCase()

    const matchesSearch =
      movement.asset?.name?.toLowerCase().includes(searchTerm) ||
      movement.asset?.assetCode?.toLowerCase().includes(searchTerm) ||
      movement.base?.name?.toLowerCase().includes(searchTerm) ||
      movement.notes?.toLowerCase().includes(searchTerm) ||
      movement.id?.toLowerCase().includes(searchTerm)

    const matchesBase =
      !selectedBase || movement.baseId === selectedBase

    const matchesType =
      !selectedType || movement.movementType === selectedType

    const movementDate = movement.createdAt?.slice(0, 10)

    const matchesStartDate =
      !startDate || movementDate >= startDate

    const matchesEndDate =
      !endDate || movementDate <= endDate

    return (
      matchesSearch &&
      matchesBase &&
      matchesType &&
      matchesStartDate &&
      matchesEndDate
    )
  })

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [search, selectedBase, selectedType, startDate, endDate])

  // Pagination
  const totalPages = Math.ceil(
    filteredMovements.length / itemsPerPage
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const paginatedMovements = filteredMovements.slice(
    startIndex,
    startIndex + itemsPerPage
  )

  // Clear filters
  const clearFilters = () => {
    setSearch('')
    setSelectedBase('')
    setSelectedType('')
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  const hasActiveFilters =
    search || selectedBase || selectedType || startDate || endDate

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#292e29]">
          Stock Movements
        </h1>

        <p className="mt-1 text-sm text-[#777d73]">
          Monitor and track all asset stock movements across military bases.
        </p>
      </div>

      {/* Summary Cards */}
      <StockMovementSummary
        totalMovements={totalMovements}
        purchaseMovements={purchaseMovements}
        transferMovements={transferMovements}
        assignmentMovements={assignmentMovements}
      />

      {/* Filters */}
      <div className="rounded-xl border border-[#e8e8e1] bg-white p-5">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <h3 className="font-semibold text-[#292e29]">
            Filter Stock Movements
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
                placeholder="Search asset, base, notes..."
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

          {/* Movement Type */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#777d73]">
              Movement Type
            </label>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
            >
              <option value="">All Types</option>
              <option value="PURCHASE">Purchase</option>
              <option value="TRANSFER_IN">Transfer In</option>
              <option value="TRANSFER_OUT">Transfer Out</option>
              <option value="ASSIGNMENT">Assignment</option>
              <option value="RETURN">Return</option>
              <option value="EXPENDITURE">Expenditure</option>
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

      {/* Stock Movement Table */}
      <StockMovementTable
        movements={paginatedMovements}
        loading={loading}
        error={error}
      />

      {/* Pagination */}
      {!loading && !error && filteredMovements.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#e8e8e1] bg-white p-4">

          <p className="text-sm text-[#777d73]">
            Showing {startIndex + 1}–
            {Math.min(
              startIndex + itemsPerPage,
              filteredMovements.length
            )}{' '}
            of {filteredMovements.length} records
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

    </div>
  )
}

export default StockMovements