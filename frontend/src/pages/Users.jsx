import { useEffect, useState } from 'react'
import {
  Users as UsersIcon,
  RefreshCw,
  Plus,
  X,
  Trash2
} from 'lucide-react'
import api from '../services/api'

function Users() {
  const [users, setUsers] = useState([])
  const [bases, setBases] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'LOGISTICS_OFFICER',
    baseId: ''
  })

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/auth/users')
      setUsers(response.data.users || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users.')
    } finally {
      setLoading(false)
    }
  }

  const fetchBases = async () => {
  try {
    const response = await api.get('/bases')

    console.log('BASE API RESPONSE:', response.data)

    setBases(response.data.bases || [])
  } catch (err) {
    console.error('Failed to fetch bases:', err)
  }
}
    const handleDeleteUser = async (user) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${user.name}?`
  )

  if (!confirmed) return

  setError('')
  setSuccess('')

  try {
    const response = await api.delete(`/auth/users/${user.id}`)

    setSuccess(response.data.message || 'User deleted successfully.')

    await fetchUsers()
  } catch (err) {
    setError(
      err.response?.data?.message || 'Failed to delete user.'
    )
  }
}


  useEffect(() => {
    fetchUsers()
    fetchBases()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'role' && value === 'ADMIN' ? { baseId: '' } : {})
    }))
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'LOGISTICS_OFFICER',
      baseId: ''
    })
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (formData.role !== 'ADMIN' && !formData.baseId) {
      setError('Please select a base for this user.')
      return
    }

    try {
      setSubmitting(true)

      const payload = {
        ...formData,
        baseId: formData.role === 'ADMIN' ? null : formData.baseId
      }

      const response = await api.post('/auth/register', payload)

      setSuccess(response.data.message || 'User created successfully.')

      resetForm()
      setShowForm(false)

      await fetchUsers()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to create user. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const getRoleLabel = (role) => {
    return role
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#30352d]">
            User Management
          </h1>
          <p className="text-sm text-[#858a80] mt-1">
            Manage system users and their access.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#dfe3d9] text-[#59634f] hover:bg-[#eef0e9] transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError('')
              setSuccess('')
              setShowForm(true)
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#68745b] text-white hover:bg-[#59634f] transition"
          >
            <Plus size={17} />
            Add User
          </button>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
          {success}
        </div>
      )}

      {error && !showForm && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* User Count */}
      <div className="bg-white border border-[#e8e9e3] rounded-xl p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#eef1e9] flex items-center justify-center">
          <UsersIcon size={23} className="text-[#68745b]" />
        </div>

        <div>
          <p className="text-sm text-[#858a80]">Total Users</p>
          <p className="text-2xl font-semibold text-[#30352d]">
            {users.length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#e8e9e3] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e8e9e3]">
          <h2 className="font-semibold text-[#30352d]">
            All Users
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#858a80]">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#858a80]">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f8f8f5] text-[#777d73]">
                <tr>
                  <th className="px-5 py-4 font-medium">Name</th>
                  <th className="px-5 py-4 font-medium">Email</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Assigned Base</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#eeeeea]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[#fafaf8] transition">
                    <td className="px-5 py-4 font-medium text-[#30352d] whitespace-nowrap">
                      {user.name}
                    </td>

                    <td className="px-5 py-4 text-[#777d73]">
                      {user.email}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#eef1e9] text-[#59634f]">
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#777d73] whitespace-nowrap">
                      {user.base
                        ? `${user.base.name} (${user.base.code})`
                        : 'Not assigned'}
                    </td>

                    <td className="px-5 py-4 text-[#858a80] whitespace-nowrap">
                      {new Date(user.createdAt).toLocaleDateString('en-IN')}
                    </td>

                    <td className="px-5 py-4">
                        <button onClick={() => handleDeleteUser(user)} className="flex items-center gap-2 text-red-600 hover:text-red-800 transition">
                            <Trash2 size={16} />
                                <span>Delete</span>
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between px-6 py-5 border-b border-[#e8e9e3]">
              <div>
                <h2 className="text-lg font-semibold text-[#30352d]">
                  Create New User
                </h2>
                <p className="text-sm text-[#858a80] mt-1">
                  Add a user to the KristalGuard system.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowForm(false)
                  setError('')
                }}
                className="text-[#858a80] hover:text-[#30352d]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
                  {error}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-[#555b50] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Enter full name"
                  className="w-full border border-[#dfe3d9] rounded-lg px-3 py-2.5 outline-none focus:border-[#68745b]"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-[#555b50] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                  className="w-full border border-[#dfe3d9] rounded-lg px-3 py-2.5 outline-none focus:border-[#68745b]"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-[#555b50] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="w-full border border-[#dfe3d9] rounded-lg px-3 py-2.5 outline-none focus:border-[#68745b]"
                />
              </div>

              {/* Base */}
{formData.role !== 'ADMIN' && (
  <div>
    <label className="block text-sm font-medium text-[#555b50] mb-1.5">
      Assign Base
    </label>
    <select
      name="baseId"
      value={formData.baseId}
      onChange={handleChange}
      required
      className="w-full border border-[#dfe3d9] rounded-lg px-3 py-2.5 outline-none focus:border-[#68745b] bg-white"
    >
      <option value="">{bases.length === 0 ? 'No bases available' : 'Select a base'}</option>

      {bases.map((base) => (
        <option key={base.id} value={base.id}>
          {base.name} ({base.code})
        </option>
      ))}
    </select>
  </div>
)}

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-[#555b50] mb-1.5">
                  User Role
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full border border-[#dfe3d9] rounded-lg px-3 py-2.5 outline-none focus:border-[#68745b] bg-white"
                >
                  <option value="LOGISTICS_OFFICER">
                    Logistics Officer
                  </option>
                  <option value="BASE_COMMANDER">
                    Base Commander
                  </option>
                  <option value="ADMIN">
                    Admin
                  </option>
                </select>
              </div>

              

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setError('')
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#dfe3d9] text-[#59634f] hover:bg-[#f5f6f2]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-lg bg-[#68745b] text-white hover:bg-[#59634f] disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create User'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Users