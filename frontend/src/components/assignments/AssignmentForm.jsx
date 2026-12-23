import { useEffect, useState } from 'react'
import { X, ClipboardList } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function AssignmentForm({ onClose, onSuccess }) {
  const { user } = useAuth()

  const isAdmin = user?.role === 'ADMIN'
  const userBaseId = user?.baseId || user?.base?.id || ''

  const [bases, setBases] = useState([])
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    baseId: userBaseId,
    assetId: '',
    quantity: '',
    assignedTo: '',
    purpose: '',
    assignmentDate: new Date().toISOString().split('T')[0],
    expectedReturnDate: '',
    referenceNumber: '',
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [baseResponse, assetResponse] = await Promise.all([
          api.get('/bases'),
          api.get('/assets'),
        ])

        setBases(baseResponse.data.bases || [])
        setAssets(assetResponse.data.assets || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load bases and assets.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (
      !formData.baseId ||
      !formData.assetId ||
      !formData.quantity ||
      !formData.assignedTo.trim() ||
      !formData.purpose.trim() ||
      !formData.assignmentDate ||
      !formData.referenceNumber.trim()
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (Number(formData.quantity) <= 0) {
      setError('Quantity must be greater than zero.')
      return
    }

    if (
      formData.expectedReturnDate &&
      formData.expectedReturnDate < formData.assignmentDate
    ) {
      setError('Expected return date cannot be earlier than assignment date.')
      return
    }

    try {
      setSubmitting(true)

      await api.post('/assignments', {
        ...formData,
        quantity: Number(formData.quantity),
        assignmentDate: new Date(
          `${formData.assignmentDate}T00:00:00`
        ).toISOString(),
        expectedReturnDate: formData.expectedReturnDate
          ? new Date(
              `${formData.expectedReturnDate}T00:00:00`
            ).toISOString()
          : null,
      })

      onSuccess()
      onClose()
    } catch (err) {
      setError(
        Array.isArray(err.response?.data?.message)
          ? err.response.data.message.map((item) => item.message).join(', ')
          : err.response?.data?.message ||
            'Failed to create assignment.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm text-[#292e29] outline-none focus:border-[#68745b] focus:ring-2 focus:ring-[#e9ede5]'

  const labelClass =
    'block text-sm font-medium text-[#555d52] mb-2'

  const availableBases = isAdmin
    ? bases
    : bases.filter((base) => base.id === userBaseId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

        <div className="flex items-center justify-between p-6 border-b border-[#e8e8e1]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e9ede5] flex items-center justify-center text-[#68745b]">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#292e29]">
                Create Assignment
              </h2>
              <p className="text-sm text-[#777d73]">
                Assign available assets to a unit or personnel.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#777d73] hover:bg-[#f6f5f0]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {loading ? (
            <p className="text-sm text-[#777d73]">
              Loading form data...
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Military Base *</label>

                  {isAdmin ? (
                    <select
                      name="baseId"
                      value={formData.baseId}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select Base</option>

                      {bases.map((base) => (
                        <option key={base.id} value={base.id}>
                          {base.name} ({base.code})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={
                        availableBases[0]?.name ||
                        'Assigned base'
                      }
                      className={`${inputClass} bg-[#f6f5f0]`}
                      disabled
                    />
                  )}
                </div>

                <div>
                  <label className={labelClass}>Asset *</label>

                  <select
                    name="assetId"
                    value={formData.assetId}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Asset</option>

                    {assets.map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.name} ({asset.assetCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Assigned To *</label>

                  <input
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleChange}
                    placeholder="Enter unit or personnel name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Quantity *</label>

                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="Enter quantity"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Purpose *</label>

                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Enter the purpose of this assignment"
                  rows="3"
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Assignment Date *</label>

                  <input
                    type="date"
                    name="assignmentDate"
                    value={formData.assignmentDate}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Expected Return Date
                  </label>

                  <input
                    type="date"
                    name="expectedReturnDate"
                    value={formData.expectedReturnDate}
                    min={formData.assignmentDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Reference Number *</label>

                <input
                  name="referenceNumber"
                  value={formData.referenceNumber}
                  onChange={handleChange}
                  placeholder="Example: ASN-SC-001"
                  className={inputClass}
                  required
                />
              </div>
            </>
          )}

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-[#e8e8e1]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-[#68745b] hover:bg-[#f6f5f0]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || submitting}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[#68745b] hover:bg-[#56624b] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AssignmentForm