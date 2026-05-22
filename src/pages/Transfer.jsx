import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiSend, FiUser, FiInfo, FiCheckCircle, FiChevronRight } from 'react-icons/fi'
import beneficiaryService from '../services/beneficiaryService'
import transactionService from '../services/transactionService'
import accountService from '../services/accountService'
import toast from 'react-hot-toast'
import { convertCurrency, formatCurrency, EXCHANGE_RATES } from '../utils/currency'

const Transfer = () => {
  const [beneficiaries, setBeneficiaries] = useState([])
  const [balanceInfo, setBalanceInfo] = useState({ balance: 0, currency: 'USD' })
  const [loading, setLoading] = useState(false)

  const [transferType, setTransferType] = useState('account') // 'account' or 'upi'
  
  const [formData, setFormData] = useState({
    receiverAccountNumber: '',
    upiId: '',
    amount: '',
    currency: 'USD',
    remarks: '',
  })

  // Transfer verification state
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [confirmedTxn, setConfirmedTxn] = useState(null)

  const loadInitialData = async () => {
    try {
      const benData = await beneficiaryService.list()
      setBeneficiaries(benData)

      const balData = await accountService.getBalance()
      setBalanceInfo(balData)
    } catch (e) {
      toast.error('Failed to sync bank profiles')
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (balanceInfo?.currency) {
      setFormData(prev => ({ ...prev, currency: balanceInfo.currency }))
    }
  }, [balanceInfo])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const selectBeneficiary = (accountNum) => {
    setFormData({
      ...formData,
      receiverAccountNumber: accountNum,
    })
    toast.success('Beneficiary account auto-filled')
  }

  const handleValidateForm = (e) => {
    e.preventDefault()
    const amt = parseFloat(formData.amount)
    
    if (transferType === 'account' && !formData.receiverAccountNumber) {
      toast.error('Receiver account number required')
      return
    }
    if (transferType === 'upi' && !formData.upiId) {
      toast.error('Receiver UPI ID required')
      return
    }
    if (isNaN(amt) || amt <= 0) {
      toast.error('Please enter a valid transfer amount')
      return
    }
    if (amt > balanceInfo.balance) {
      toast.error('Insufficient funds available')
      return
    }

    setShowConfirmModal(true)
  }

  const handleExecuteTransfer = async () => {
    setLoading(true)
    setShowConfirmModal(false)

    try {
      // Convert to base USD for backend processing and round to 2 decimal places
      const amountInBaseUSD = Number(convertCurrency(parseFloat(formData.amount), formData.currency, 'USD').toFixed(2))

      let result;
      if (transferType === 'account') {
        result = await transactionService.transfer(
          formData.receiverAccountNumber,
          amountInBaseUSD,
          formData.remarks || null
        )
      } else {
        result = await transactionService.upiTransfer(
          formData.upiId,
          amountInBaseUSD,
          formData.remarks || null
        )
      }

      setConfirmedTxn(result)
      toast.success('Ledger transfer executed successfully!')

      // Sync balance
      const newBal = await accountService.getBalance()
      setBalanceInfo(newBal)

      // Reset fields
      setFormData({
        receiverAccountNumber: '',
        upiId: '',
        amount: '',
        currency: balanceInfo.currency || 'USD',
        remarks: '',
      })
    } catch (err) {
      let msg = 'Ledger rollback. Transfer failed.'
      if (err.response?.data?.detail) {
        msg = typeof err.response.data.detail === 'string' 
          ? err.response.data.detail 
          : err.response.data.detail[0]?.msg || msg
      }
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Transfer Funds</h1>
        <p className="text-sm text-gray-400">Instantly execute secure real-time internal bank transfers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Transfer form */}
        <div className="md:col-span-2 glass-card p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Outflow Authorization Form
            </span>
            <div className="text-right">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Available Balance</span>
              <span className="text-base font-bold text-success-400">
                {formatCurrency(convertCurrency(balanceInfo.balance, 'USD', balanceInfo.currency || 'USD'), balanceInfo.currency || 'USD')}
              </span>
            </div>
          </div>

          <div className="flex gap-4 mb-6 border-b border-white/10 pb-4">
            <button
              onClick={() => setTransferType('account')}
              className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all ${transferType === 'account' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              Account Transfer
            </button>
            <button
              onClick={() => setTransferType('upi')}
              className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all ${transferType === 'upi' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              UPI Transfer
            </button>
          </div>

          <form onSubmit={handleValidateForm} className="space-y-6">
            {transferType === 'account' ? (
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Beneficiary Account Number
                </label>
                <input
                  type="text"
                  name="receiverAccountNumber"
                  placeholder="10XXXXXX"
                  value={formData.receiverAccountNumber}
                  onChange={handleChange}
                  className="input-field font-mono"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Beneficiary UPI ID
                </label>
                <input
                  type="text"
                  name="upiId"
                  placeholder="user@ebank"
                  value={formData.upiId}
                  onChange={handleChange}
                  className="input-field font-mono"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Transfer Amount
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  name="amount"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  value={formData.amount}
                  onChange={handleChange}
                  className="input-field flex-1"
                  required
                />
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="input-field w-24 bg-navy-950"
                >
                  {Object.keys(EXCHANGE_RATES).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Reference Remarks (Optional)
              </label>
              <input
                type="text"
                name="remarks"
                placeholder="Invoice reference, split bill, etc."
                value={formData.remarks}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
              <FiSend />
              <span>Initiate Security Transfer</span>
            </button>
          </form>
        </div>

        {/* Beneficiaries checklist sidebar */}
        <div className="glass-card p-6 flex flex-col">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-4">
            Select Registered Payee
          </span>
          <div className="space-y-3 overflow-y-auto max-h-[340px] pr-1">
            {beneficiaries.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">
                No payees registered.{' '}
                <Link to="/beneficiaries" className="text-primary-400 hover:underline block mt-1">
                  Add one here
                </Link>
              </div>
            ) : (
              beneficiaries.map((b) => (
                <button
                  key={b.id}
                  onClick={() => selectBeneficiary(b.beneficiary_account)}
                  className="w-full text-left p-3.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-200 flex justify-between items-center group"
                >
                  <div>
                    <span className="text-xs font-semibold text-white block truncate max-w-[140px]">
                      {b.beneficiary_name}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">{b.beneficiary_account}</span>
                  </div>
                  <FiChevronRight className="text-gray-500 group-hover:text-white transition-colors" />
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card p-6 bg-navy-950 border-white/10 shadow-2xl animate-scale-up text-center">
            <FiInfo className="text-4xl text-warning-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Confirm Ledger Outflow</h3>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              You are about to authorize a transfer of{' '}
              <strong className="text-white">{formatCurrency(parseFloat(formData.amount), formData.currency)}</strong>{' '}
              to {transferType === 'account' ? 'account' : 'UPI ID'} <strong className="text-primary-400 font-mono">{transferType === 'account' ? formData.receiverAccountNumber : formData.upiId}</strong>. This transaction is final.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 btn-outline py-2.5"
              >
                Abort
              </button>
              <button
                onClick={handleExecuteTransfer}
                className="flex-1 btn-primary py-2.5"
              >
                Confirm & Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Transaction Details Modal */}
      {confirmedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card p-6 bg-navy-950 border-success-500/20 shadow-2xl text-center">
            <FiCheckCircle className="text-5xl text-success-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-1">Transfer Complete</h3>
            <span className={`badge ${confirmedTxn.transaction_status === 'success' ? 'badge-success' : 'badge-warning'} uppercase font-bold text-xs tracking-wider mb-4`}>
              {confirmedTxn.transaction_status}
            </span>

            <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-left space-y-2 mb-6 font-mono text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Ref Number:</span>
                <span className="text-white font-semibold">{confirmedTxn.reference_number}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Beneficiary:</span>
                <span className="text-white">{confirmedTxn.receiver_account_number || formData.upiId}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Amount:</span>
                <span className="text-success-400 font-bold">{formatCurrency(convertCurrency(confirmedTxn.amount, 'USD', balanceInfo.currency || 'USD'), balanceInfo.currency || 'USD')}</span>
              </div>
            </div>

            <button
              onClick={() => setConfirmedTxn(null)}
              className="w-full btn-primary py-2.5"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Transfer
