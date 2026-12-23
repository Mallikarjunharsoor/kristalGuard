import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import AssignmentSummary from '../components/assignments/AssignmentSummary'
import AssignmentTable from '../components/assignments/AssignmentTable'
import AssignmentDetails from '../components/assignments/AssignmentDetails'
import { Plus, X, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AssignmentForm from '../components/assignments/AssignmentForm'

function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedAssignment, setSelectedAssignment] = useState(null)

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedBase, setSelectedBase] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const { user } = useAuth()
  const [showAssignmentForm, setShowAssignmentForm] = useState(false)
  const itemsPerPage = 5
  // Fetch assignments
  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/assignments')

      setAssignments(response.data.assignments || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to fetch assignments'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAssignments()
  }, [fetchAssignments])

  // Unique bases
  const uniqueBases = new Map()

  assignments.forEach((assignment) => {
    if (assignment.base) {
      uniqueBases.set(
        assignment.baseId,
        assignment.base
      )
    }
  })

  const bases = [...uniqueBases.entries()]

  // Available statuses
  const statuses = [
    ...new Set(
      assignments
        .map((assignment) => assignment.status)
        .filter(Boolean)
    ),
  ]

  // Validate date range
  const invalidDateRange =
    startDate && endDate && startDate > endDate

  // Filter assignments
  const filteredAssignments = invalidDateRange
    ? []
    : assignments.filter((assignment) => {
        const searchTerm = search.toLowerCase().trim()

        const matchesSearch =
          assignment.referenceNumber
            ?.toLowerCase()
            .includes(searchTerm) ||
          assignment.asset?.name
            ?.toLowerCase()
            .includes(searchTerm) ||
          assignment.asset?.assetCode
            ?.toLowerCase()
            .includes(searchTerm) ||
          assignment.assignedTo
            ?.toLowerCase()
            .includes(searchTerm) ||
          assignment.base?.name
            ?.toLowerCase()
            .includes(searchTerm)

        const matchesBase =
          selectedBase === 'all' ||
          assignment.baseId === selectedBase

        const matchesStatus =
          selectedStatus === 'all' ||
          assignment.status === selectedStatus

        const assignmentDate =
          assignment.assignmentDate?.split('T')[0] || ''

        const matchesStartDate =
          !startDate || assignmentDate >= startDate

        const matchesEndDate =
          !endDate || assignmentDate <= endDate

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
    filteredAssignments.length / itemsPerPage
  )

  const startIndex = (currentPage - 1) * itemsPerPage

  const paginatedAssignments = filteredAssignments.slice(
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
<div className="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 className="text-2xl font-semibold text-[#292f29]">
      Assignments
    </h1>

    <p className="mt-1 text-sm text-[#777d73]">
      Monitor and manage asset assignments across military bases.
    </p>
  </div>

  {(user?.role === 'ADMIN' || user?.role === 'BASE_COMMANDER') && (
    <button
      onClick={() => setShowAssignmentForm(true)}
      className="flex items-center gap-2 rounded-lg bg-[#68745b] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#56614b]"
    >
      <Plus size={18} />
      Add Assignment
    </button>
  )}
</div>

      {/* Summary */}
      {!loading && !error && (
        <AssignmentSummary assignments={assignments} />
      )}

      {/* Filter Section */}
      {!loading && !error && assignments.length > 0 && (
        <div className="rounded-xl border border-[#e8e8e1] bg-white p-5 shadow-sm">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <h2 className="font-semibold text-[#292f29]">
              Filter Assignments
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
                  placeholder="Reference, asset or unit..."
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
          Loading assignments...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* No Records */}
      {!loading && !error && assignments.length === 0 && (
        <div className="rounded-xl border border-[#e8e8e1] bg-white p-8 text-center">
          <p className="font-medium text-[#292f29]">
            No assignment records found.
          </p>

          <p className="mt-1 text-sm text-[#777d73]">
            Assignment records will appear here once available.
          </p>
        </div>
      )}

      {/* No Matching Results */}
      {!loading &&
        !error &&
        assignments.length > 0 &&
        filteredAssignments.length === 0 && (
          <div className="rounded-xl border border-[#e8e8e1] bg-white p-8 text-center">

            <p className="font-medium text-[#292f29]">
              No matching assignments found.
            </p>

            <p className="mt-1 text-sm text-[#777d73]">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-[#68745b] px-4 py-2 text-sm font-medium text-white hover:bg-[#56614b]"
            >
              Clear Filters
            </button>

          </div>
        )}

      {/* Assignment Table */}
      {!loading &&
        !error &&
        filteredAssignments.length > 0 && (
          <>

            <AssignmentTable
              assignments={paginatedAssignments}
              onView={setSelectedAssignment}
            />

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
                    filteredAssignments.length
                  )}
                </span>

                {' '}of{' '}

                <span className="font-medium text-[#292f29]">
                  {filteredAssignments.length}
                </span>

                {' '}assignments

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

      {/* Assignment Details Modal */}
      {selectedAssignment && (
        <AssignmentDetails
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
      {showAssignmentForm && (
  <AssignmentForm
    onClose={() => setShowAssignmentForm(false)}
    onSuccess={fetchAssignments}
  />
)}
    </div>
  )
}

export default Assignments