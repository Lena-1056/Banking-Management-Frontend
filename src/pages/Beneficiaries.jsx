import React, { useState, useEffect } from 'react'
import { FiPlus, FiTrash2, FiUserPlus, FiUser } from 'react-icons/fi'
import beneficiaryService from '../services/beneficiaryService'
import toast from 'react-hot-toast'

const Beneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([])
  const [loading, setLoading] = useState(true)

  const [formData, setFormData] = useState({
    name: '',
    accountNumber: '',
    bankName: 'Enterprise Bank',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadBeneficiaries = async () => {
    try {
      setLoading(true)
      const data = await beneficiaryService.list()
      setBeneficiaries(data)
    } catch (e) {
      toast.error('Failed to load beneficiary records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBeneficiaries()
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleAddBeneficiary = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.accountNumber) {
      toast.error('Please input a payee name and account number')
      return
    }

    setIsSubmitting(true)
    try {
      const added = await beneficiaryService.add(
        formData.name,
        formData.accountNumber,
        formData.bankName
      )
      toast.success(`${added.beneficiary_name} registered successfully!`)
      setFormData({ name: '', accountNumber: '', bankName: 'Enterprise Bank' })
      loadBeneficiaries()
    } catch (err) {
      const msg = err.response?.data?.detail || 'Payee addition failed. Verify account exists.'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveBeneficiary = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from your payees?`)) {
      return
    }

    try {
      await beneficiaryService.remove(id)
      toast.success(`${name} removed successfully`)
      loadBeneficiaries()
    } catch (e) {
      toast.error('Failed to remove beneficiary record')
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Registered Beneficiaries</h1>
        <p className="text-sm text-gray-400">Manage payee accounts for rapid internal bank transactions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Registration form */}
        <div className="glass-card p-6 md:p-8 h-fit">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <FiUserPlus className="text-primary-400" /> Register New Payee
          </h2>

          <form onSubmit={handleAddBeneficiary} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Payee Full Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Jane Smith"
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Payee Account Number
              </label>
              <input
                type="text"
                name="accountNumber"
                placeholder="10XXXXXX"
                value={formData.accountNumber}
                onChange={handleChange}
                className="input-field font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Destination Institution
              </label>
              <input
                type="text"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary py-2.5 flex items-center justify-center gap-2"
            >
              <FiPlus />
              <span>Add to Beneficiaries</span>
            </button>
          </form>
        </div>

        {/* Payee display list */}
        <div className="lg:col-span-2 glass-card p-6">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-6">
            Active Payees ({beneficiaries.length})
          </span>

          {loading ? (
            <div className="flex justify-center py-12">
              <span className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : beneficiaries.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No registered beneficiaries. Add one to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beneficiaries.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all duration-300 flex justify-between items-center group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-primary-600/10 border border-primary-500/20 flex items-center justify-center text-primary-400">
                      <FiUser className="text-lg" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-white block truncate max-w-[160px]">
                        {b.beneficiary_name}
                      </span>
                      <span className="text-[11px] text-gray-500 font-mono block">Acc: {b.beneficiary_account}</span>
                      <span className="text-[9px] text-primary-400 font-semibold uppercase">{b.bank_name}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveBeneficiary(b.id, b.beneficiary_name)}
                    className="p-2 text-gray-500 hover:text-danger-400 hover:bg-danger-500/10 rounded-lg transition-all duration-300"
                    title="Remove beneficiary"
                  >
                    <FiTrash2 className="text-base" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Beneficiaries
