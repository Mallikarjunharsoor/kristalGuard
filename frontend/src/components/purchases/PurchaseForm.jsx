import { useEffect, useState } from 'react'
import { X, ShoppingCart } from 'lucide-react'
import api from '../../services/api'

function PurchaseForm({ onClose, onSuccess }) {
  const [bases, setBases] = useState([])
  const [assets, setAssets] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    baseId: '',
    assetId: '',
    supplier: '',
    quantity: '',
    unitCost: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    referenceNumber: '',
  })

  useEffect(() => {
    const fetchFormData = async () => {
      try {
        const [baseResponse, assetResponse] = await Promise.all([
          api.get('/bases'),
          api.get('/assets'),
        ])

        setBases(baseResponse.data.bases)
        setAssets(assetResponse.data.assets)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load bases and assets.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchFormData()
  }, [])

  const totalCost =
    Number(formData.quantity || 0) *
    Number(formData.unitCost || 0)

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
      !formData.supplier.trim() ||
      !formData.quantity ||
      !formData.unitCost ||
      !formData.purchaseDate ||
      !formData.referenceNumber.trim()
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (
      Number(formData.quantity) <= 0 ||
      Number(formData.unitCost) <= 0
    ) {
      setError('Quantity and unit cost must be greater than zero.')
      return
    }

    try {
      setSubmitting(true)

      await api.post('/purchases', {
        ...formData,
        quantity: Number(formData.quantity),
        unitCost: Number(formData.unitCost),
      })

      onSuccess()
      onClose()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to create purchase.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full border border-[#e8e8e1] rounded-lg px-4 py-2.5 text-sm text-[#292e29] outline-none focus:border-[#68745b] focus:ring-2 focus:ring-[#e9ede5]'

  const labelClass =
    'block text-sm font-medium text-[#555d52] mb-2'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#e8e8e1]">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e9ede5] flex items-center justify-center text-[#68745b]">
              <ShoppingCart size={21} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#292e29]">
                Add Purchase
              </h2>
              <p className="text-sm text-[#777d73]">
                Record a new asset procurement.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#777d73] hover:bg-[#f6f5f0]"
          >
            <X size={20} />
          </button>

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {loading ? (
            <p className="text-sm text-[#777d73]">
              Loading form data...
            </p>
          ) : (
            <>
              {/* Base and Asset */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>
                    Military Base *
                  </label>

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
                        {base.name} ({base.code}) - {base.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Asset *
                  </label>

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

              {/* Supplier and Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>
                    Supplier Name *
                  </label>

                  <input
                    type="text"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                    placeholder="Enter supplier name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Reference Number *
                  </label>

                  <input
                    type="text"
                    name="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={handleChange}
                    placeholder="Enter reference number"
                    className={inputClass}
                    required
                  />
                </div>

              </div>

              {/* Quantity and Cost */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>
                    Quantity *
                  </label>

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

                <div>
                  <label className={labelClass}>
                    Unit Cost (₹) *
                  </label>

                  <input
                    type="number"
                    name="unitCost"
                    min="0.01"
                    step="0.01"
                    value={formData.unitCost}
                    onChange={handleChange}
                    placeholder="Enter unit cost"
                    className={inputClass}
                    required
                  />
                </div>

              </div>

              {/* Purchase Date */}
              <div>
                <label className={labelClass}>
                  Purchase Date *
                </label>

                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              {/* Total Cost */}
              <div className="bg-[#f6f5f0] border border-[#e8e8e1] rounded-xl p-4 flex items-center justify-between">

                <div>
                  <p className="text-sm text-[#777d73]">
                    Total Purchase Cost
                  </p>

                  <p className="text-xs text-[#999e95] mt-1">
                    Quantity × Unit Cost
                  </p>
                </div>

                <p className="text-xl font-semibold text-[#68745b]">
                  ₹{totalCost.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>

              </div>
            </>
          )}

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
              {error}
            </p>
          )}

          {/* Footer */}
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
              {submitting ? 'Saving...' : 'Save Purchase'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default PurchaseForm