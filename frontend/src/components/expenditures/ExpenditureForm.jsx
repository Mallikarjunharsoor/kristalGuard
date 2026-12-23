import { useEffect, useState } from 'react'
import { X, PackageMinus } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function ExpenditureForm({ onClose, onSuccess }) {
  const { user } = useAuth()

  const isAdmin = user?.role === 'ADMIN'
  const userBaseId = user?.baseId || user?.base?.id || ''

  const [bases, setBases] = useState([])
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    baseId: userBaseId,
    assetId: '',
    quantity: '',
    reason: '',
    expenditureDate: new Date().toISOString().slice(0, 10),
    referenceNumber: '',
  })

  useEffect(() => {
    const fetchFormData = async () => {
      try {
        setFetching(true)

        const [baseResponse, assetResponse] = await Promise.all([
          api.get('/bases'),
          api.get('/assets'),
        ])

        setBases(baseResponse.data.bases || [])
        setAssets(assetResponse.data.assets || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load form data.'
        )
      } finally {
        setFetching(false)
      }
    }

    fetchFormData()
  }, [])

  useEffect(() => {
    if (!isAdmin && userBaseId) {
      setFormData((prev) => ({
        ...prev,
        baseId: userBaseId,
      }))
    }
  }, [isAdmin, userBaseId])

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

    if (!formData.baseId) {
      setError('Please select a base.')
      return
    }

    if (!formData.assetId) {
      setError('Please select an asset.')
      return
    }

    if (!formData.quantity || Number(formData.quantity) < 1) {
      setError('Quantity must be at least 1.')
      return
    }

    if (formData.reason.trim().length < 5) {
      setError('Please enter a reason with at least 5 characters.')
      return
    }

    if (!formData.referenceNumber.trim()) {
      setError('Reference number is required.')
      return
    }

    try {
      setLoading(true)

      await api.post('/expenditures', {
        ...formData,
        quantity: Number(formData.quantity),
        expenditureDate: new Date(
          `${formData.expenditureDate}T12:00:00.000Z`
        ).toISOString(),
      })

      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.map((issue) => issue.message).join(', ')
          : message || 'Failed to record expenditure.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#e8e8e1] px-3 py-2.5 text-sm outline-none focus:border-[#68745b]'

  const labelClass =
    'mb-2 block text-xs font-medium text-[#777d73]'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b border-[#e8e8e1] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#e9ede5] p-2 text-[#68745b]">
              <PackageMinus size={20} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#292e29]">
                Record Expenditure
              </h2>
              <p className="text-xs text-[#777d73]">
                Record assets consumed or expended.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#777d73] hover:bg-[#f3f4f0]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {fetching ? (
            <p className="py-6 text-center text-sm text-[#777d73]">
              Loading form data...
            </p>
          ) : (
            <>
              {/* Base */}
              <div>
                <label className={labelClass}>Military Base</label>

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
                        {base.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={
                      bases.find((base) => base.id === userBaseId)?.name ||
                      'Your assigned base'
                    }
                    disabled
                    className={`${inputClass} bg-[#f5f5f2]`}
                  />
                )}
              </div>

              {/* Asset */}
              <div>
                <label className={labelClass}>Asset</label>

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

              {/* Quantity */}
              <div>
                <label className={labelClass}>Quantity</label>

                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max="10000"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="Enter quantity"
                  className={inputClass}
                  required
                />
              </div>

              {/* Reason */}
              <div>
                <label className={labelClass}>Reason for Expenditure</label>

                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Explain why these assets are being expended..."
                  rows="3"
                  className={inputClass}
                  required
                />
              </div>

              {/* Date and Reference */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Expenditure Date</label>

                  <input
                    type="date"
                    name="expenditureDate"
                    value={formData.expenditureDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Reference Number</label>

                  <input
                    type="text"
                    name="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={handleChange}
                    placeholder="EXP-001"
                    maxLength="50"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 border-t border-[#e8e8e1] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#e8e8e1] px-4 py-2.5 text-sm font-medium text-[#68745b] hover:bg-[#f5f5f2]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || fetching}
              className="rounded-lg bg-[#68745b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#566149] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Recording...' : 'Record Expenditure'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default ExpenditureForm