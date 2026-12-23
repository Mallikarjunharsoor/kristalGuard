import { useEffect, useState } from 'react'
import { X, ArrowLeftRight } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function TransferForm({ onClose, onSuccess }) {
  const { user } = useAuth()

  const isAdmin = user?.role === 'ADMIN'
  const userBaseId = user?.baseId || user?.base?.id || ''

  const [bases, setBases] = useState([])
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    sourceBaseId: userBaseId,
    destinationBaseId: '',
    assetId: '',
    quantity: '',
    referenceNumber: '',
    transferDate: new Date().toISOString().slice(0, 10),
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
        sourceBaseId: userBaseId,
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

    if (!formData.sourceBaseId) {
      setError('Please select a source base.')
      return
    }

    if (!formData.destinationBaseId) {
      setError('Please select a destination base.')
      return
    }

    if (formData.sourceBaseId === formData.destinationBaseId) {
      setError('Source and destination bases cannot be the same.')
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

    if (!formData.referenceNumber.trim()) {
      setError('Reference number is required.')
      return
    }

    try {
      setLoading(true)

      await api.post('/transfers', {
        ...formData,
        quantity: Number(formData.quantity),
        transferDate: new Date(
          `${formData.transferDate}T12:00:00.000Z`
        ).toISOString(),
      })

      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.map((issue) => issue.message).join(', ')
          : message || 'Failed to create transfer.'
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

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e8e8e1] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#e9ede5] p-2 text-[#68745b]">
              <ArrowLeftRight size={20} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#292e29]">
                Create Transfer
              </h2>

              <p className="text-xs text-[#777d73]">
                Move assets between military bases.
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

        {/* Form */}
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
              {/* Source Base */}
              <div>
                <label className={labelClass}>Source Base</label>

                {isAdmin ? (
                  <select
                    name="sourceBaseId"
                    value={formData.sourceBaseId}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Source Base</option>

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

              {/* Destination Base */}
              <div>
                <label className={labelClass}>
                  Destination Base
                </label>

                <select
                  name="destinationBaseId"
                  value={formData.destinationBaseId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select Destination Base</option>

                  {bases
                    .filter((base) => base.id !== formData.sourceBaseId)
                    .map((base) => (
                      <option key={base.id} value={base.id}>
                        {base.name}
                      </option>
                    ))}
                </select>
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
                  placeholder="Enter transfer quantity"
                  className={inputClass}
                  required
                />
              </div>

              {/* Date and Reference */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Transfer Date</label>

                  <input
                    type="date"
                    name="transferDate"
                    value={formData.transferDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Reference Number
                  </label>

                  <input
                    type="text"
                    name="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={handleChange}
                    placeholder="TRF-001"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* Actions */}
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
              {loading ? 'Creating...' : 'Create Transfer'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default TransferForm