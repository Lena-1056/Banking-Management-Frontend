import React, { useState } from 'react'
import { FiDollarSign, FiCheckCircle } from 'react-icons/fi'
import transactionService from '../services/transactionService'
import toast from 'react-hot-toast'

const Deposit = () => {
  const [amount, setAmount] = useState('')
  const [remarks, setRemarks] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleDeposit = async (e) => {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    setLoading(true)
    try {
      await transactionService.deposit(parseFloat(amount), remarks)
      setSuccess(true)
      toast.success('Deposit successful!')
      setAmount('')
      setRemarks('')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Deposit failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Cash Deposit</h1>
        <p className="text-sm text-gray-400">Simulate a physical branch cash deposit to your primary account.</p>
      </div>

      <div className="glass-card p-6 md:p-8">
        {success ? (
          <div className="text-center py-10">
            <FiCheckCircle className="text-6xl text-success-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Deposit Successful!</h3>
            <p className="text-gray-400 mb-6">Your funds have been securely credited to your account.</p>
            <button onClick={() => setSuccess(false)} className="btn-primary py-2 px-6">
              Make Another Deposit
            </button>
          </div>
        ) : (
          <form onSubmit={handleDeposit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Deposit Amount
              </label>
              <div className="relative">
                <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Remarks (Optional)
              </label>
              <input
                type="text"
                placeholder="E.g., ATM Deposit"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3">
              {loading ? 'Processing...' : 'Confirm Deposit'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default Deposit
