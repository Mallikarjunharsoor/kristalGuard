import { useEffect, useState, useCallback } from 'react'
import { Search, X, Plus } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import TransferForm from '../components/transfers/TransferForm'
import TransferSummary from '../components/transfers/TransferSummary'
import TransferTable from '../components/transfers/TransferTable'

function Transfers() {
  const [transfers, setTransfers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const [showTransferForm, setShowTransferForm] = useState(false)

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedBase, setSelectedBase] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const itemsPerPage = 5

  // Fetch transfers
  const fetchTransfers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/transfers')
      setTransfers(response.data.transfers || [])
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to fetch transfers'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTransfers()
  }, [fetchTransfers])

  // Get unique bases
  const uniqueBases = new Map()

  transfers.forEach((transfer) => {
    if (transfer.sourceBase) {
      uniqueBases.set(
        transfer.sourceBaseId,
        transfer.sourceBase
      )
    }

    if (transfer.destinationBase) {
      uniqueBases.set(
        transfer.destinationBaseId,
        transfer.destinationBase
      )
    }
  })

  const bases = [...uniqueBases.entries()]

  // Get available statuses
  const statuses = [
    ...new Set(
      transfers
        .map((transfer) => transfer.status)
        .filter(Boolean)
    ),
  ]

  // Validate date range
  const invalidDateRange =
    startDate && endDate && startDate > endDate

  // Filter transfers
  const filteredTransfers = invalidDateRange
    ? []
    : transfers.filter((transfer) => {
        const searchTerm = search.toLowerCase().trim()

        const matchesSearch =
          transfer.referenceNumber
            ?.toLowerCase()
            .includes(searchTerm) ||
          transfer.asset?.name
            ?.toLowerCase()
            .includes(searchTerm) ||
          transfer.sourceBase?.name
            ?.toLowerCase()
            .includes(searchTerm) ||
          transfer.destinationBase?.name
            ?.toLowerCase()
            .includes(searchTerm)

        const matchesBase =
          selectedBase === 'all' ||
          transfer.sourceBaseId === selectedBase ||
          transfer.destinationBaseId === selectedBase

        const matchesStatus =
          selectedStatus === 'all' ||
          transfer.status === selectedStatus

        const transferDate = transfer.transferDate
          ? transfer.transferDate.split('T')[0]
          : ''

        const matchesStartDate =
          !startDate || transferDate >= startDate

        const matchesEndDate =
          !endDate || transferDate <= endDate

        return (
          matchesSearch &&
          matchesBase &&
          matchesStatus &&
          matchesStartDate &&
          matchesEndDate
        )
      })

  // Pagination
  const totalPages = Math.ceil(
    filteredTransfers.length / itemsPerPage
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const paginatedTransfers = filteredTransfers.slice(
    startIndex,
    startIndex + itemsPerPage
  )

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [
    search,
    selectedBase,
    selectedStatus,
    startDate,
    endDate,
  ])

  // Clear filters
  const clearFilters = () => {
    setSearch('')
    setSelectedBase('all')
    setSelectedStatus('all')
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  const hasActiveFilters =
    search ||
    selectedBase !== 'all' ||
    selectedStatus !== 'all' ||
    startDate ||
    endDate

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      {/* Page Heading */}
<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <h1 className="text-2xl font-semibold text-[#292f29]">
      Transfers
    </h1>

    <p className="mt-1 text-sm text-[#777d73]">
      Monitor and manage asset transfers between military bases.
    </p>
  </div>

  {(user?.role === 'ADMIN' ||
    user?.role === 'BASE_COMMANDER' ||
    user?.role === 'LOGISTICS_OFFICER') && (
    <button
      onClick={() => setShowTransferForm(true)}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#68745b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#566149]"
    >
      <Plus size={17} />
      Create Transfer
    </button>
  )}
</div>

      {/* Summary */}
      {!loading && !error && (
        <TransferSummary transfers={transfers} />
      )}

      {/* Filters */}
      {!loading && !error && transfers.length > 0 && (
        <div className="rounded-xl border border-[#e8e8e1] bg-white p-5 shadow-sm">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-[#292f29]">
              Filter Transfers
            </h2>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm font-medium text-[#68745b] hover:text-[#292f29]"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">

            {/* Search */}
            <div className="sm:col-span-2 xl:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-[#555c52]">
                Search
              </label>

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#92978e]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Reference, asset or base..."
                  className="w-full rounded-lg border border-[#e8e8e1] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#68745b]"
                />
              </div>
            </div>

            {/* Base Filter */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#555c52]">
                Base
              </label>

              <select
                value={selectedBase}
                onChange={(e) => setSelectedBase(e.target.value)}
                className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
              >
                <option value="all">All Bases</option>

                {bases.map(([id, base]) => (
                  <option key={id} value={id}>
                    {base.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#555c52]">
                Status
              </label>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
              >
                <option value="all">All Statuses</option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#555c52]">
                From Date
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#555c52]">
                To Date
              </label>

              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-[#e8e8e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#68745b]"
              />
            </div>

          </div>

          {invalidDateRange && (
            <p className="mt-3 text-sm text-red-600">
              End date cannot be earlier than start date.
            </p>
          )}

        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="text-sm text-[#777d73]">
          Loading transfers...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && transfers.length === 0 && (
        <div className="rounded-xl border border-[#e8e8e1] bg-white p-8 text-center">
          <p className="font-medium text-[#292f29]">
            No transfer records found.
          </p>
          <p className="mt-1 text-sm text-[#777d73]">
            Transfer records will appear here once available.
          </p>
        </div>
      )}

      {/* No Filter Results */}
      {!loading &&
        !error &&
        transfers.length > 0 &&
        filteredTransfers.length === 0 && (
          <div className="rounded-xl border border-[#e8e8e1] bg-white p-8 text-center">
            <p className="font-medium text-[#292f29]">
              No matching transfers found.
            </p>

            <p className="mt-1 text-sm text-[#777d73]">
              Try changing your filters or search term.
            </p>

            <button
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-[#68745b] px-4 py-2 text-sm font-medium text-white hover:bg-[#56614b]"
            >
              Clear Filters
            </button>
          </div>
        )}

      {/* Transfer Table */}
      {!loading &&
        !error &&
        filteredTransfers.length > 0 && (
          <>
            <TransferTable transfers={paginatedTransfers} />

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#e8e8e1] bg-white px-5 py-4 sm:flex-row">

              <p className="text-sm text-[#777d73]">
                Showing{' '}
                <span className="font-medium text-[#292f29]">
                  {startIndex + 1}
                </span>
                {' '}to{' '}
                <span className="font-medium text-[#292f29]">
                  {Math.min(
                    startIndex + itemsPerPage,
                    filteredTransfers.length
                  )}
                </span>
                {' '}of{' '}
                <span className="font-medium text-[#292f29]">
                  {filteredTransfers.length}
                </span>
                {' '}transfers
              </p>

              <div className="flex items-center gap-2">

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-[#e8e8e1] px-3 py-2 text-sm text-[#555c52] transition hover:bg-[#f6f5f0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-sm text-[#555c52]">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(prev + 1, totalPages)
                    )
                  }
                  disabled={currentPage >= totalPages}
                  className="rounded-lg border border-[#e8e8e1] px-3 py-2 text-sm text-[#555c52] transition hover:bg-[#f6f5f0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            </div>
          </>
        )}
      {showTransferForm && (
  <TransferForm
    onClose={() => setShowTransferForm(false)}
    onSuccess={fetchTransfers}
  />
)}
    </div>
  )
}

export default Transfers