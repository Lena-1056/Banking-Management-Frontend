import React, { useState, useEffect } from 'react'
import { FiCreditCard, FiBriefcase, FiPlus, FiTrash2 } from 'react-icons/fi'
import cardService from '../services/cardService'
import accountService from '../services/accountService'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'

const LinkedAccounts = () => {
  const { user } = useSelector((state) => state.auth)
  const [cards, setCards] = useState([])
  const [banks, setBanks] = useState([])
  const [currency, setCurrency] = useState('USD')
  const [loading, setLoading] = useState(false)
  
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('card') // 'card' or 'bank'
  const [step, setStep] = useState(1) // 1: Form, 2: OTP
  
  const [refId, setRefId] = useState('')
  const [otp, setOtp] = useState('')

  const [cardData, setCardData] = useState({ card_type: 'debit', card_number: '', expiry_date: '', cardholder_name: '', cvv: '' })
  const [bankData, setBankData] = useState({ bank_name: '', account_number: '', routing_number: '' })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const c = await cardService.getCards()
      const b = await cardService.getBanks()
      const bal = await accountService.getBalance()
      setCards(c)
      setBanks(b)
      if (bal && bal.currency) {
        setCurrency(bal.currency)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleInitiate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await cardService.initiateLink(modalType, user.phone || '9999999999')
      setRefId(res.reference_id)
      setStep(2)
      toast.success(res.message, { duration: 5000 })
    } catch (err) {
      toast.error('Failed to initiate linking')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (modalType === 'card') {
        await cardService.verifyCard(refId, otp, cardData)
      } else {
        await cardService.verifyBank(refId, otp, bankData)
      }
      toast.success('Successfully linked!')
      setShowModal(false)
      fetchData()
    } catch (err) {
      let errorMsg = 'Invalid OTP or processing error'
      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          errorMsg = err.response.data.detail[0].msg
        } else {
          errorMsg = err.response.data.detail
        }
      }
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return
    
    try {
      if (type === 'card') {
        await cardService.deleteCard(id)
      } else {
        await cardService.deleteBank(id)
      }
      toast.success(`${type === 'card' ? 'Card' : 'Bank account'} deleted successfully`)
      fetchData()
    } catch (err) {
      toast.error(`Failed to delete ${type}`)
    }
  }

  const openModal = (type) => {
    setModalType(type)
    setStep(1)
    setOtp('')
    setRefId('')
    setShowModal(true)
  }

  const getBankCodeLabel = (curr) => {
    switch(curr) {
      case 'INR': return 'IFSC Code'
      case 'GBP': return 'Sort Code'
      case 'EUR': return 'IBAN / BIC'
      case 'USD':
      default: return 'Routing Number'
    }
  }

  return (
    <div className="space-y-6 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FiCreditCard className="text-primary-400" /> Linked Cards
            </h2>
            <button onClick={() => openModal('card')} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              <FiPlus /> Add Card
            </button>
          </div>
          {cards.length === 0 ? (
            <p className="text-xs text-gray-500">No cards linked yet.</p>
          ) : (
            <div className="space-y-3">
              {cards.map(c => (
                <div key={c.id} className="bg-white/5 p-3 rounded flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-white uppercase">{c.card_type} CARD</p>
                    <p className="text-xs text-gray-400 font-mono">{c.card_number}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="badge badge-success text-[10px]">Active</span>
                    <button onClick={() => handleDelete(c.id, 'card')} className="text-gray-400 hover:text-red-400 p-1 transition-colors">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FiBriefcase className="text-warning-400" /> External Banks
            </h2>
            <button onClick={() => openModal('bank')} className="text-xs text-warning-400 hover:text-warning-300 flex items-center gap-1">
              <FiPlus /> Add Bank
            </button>
          </div>
          {banks.length === 0 ? (
            <p className="text-xs text-gray-500">No bank accounts linked yet.</p>
          ) : (
            <div className="space-y-3">
              {banks.map(b => (
                <div key={b.id} className="bg-white/5 p-3 rounded flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-white uppercase">{b.bank_name}</p>
                    <p className="text-xs text-gray-400 font-mono">{b.account_number}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="badge badge-success text-[10px]">Verified</span>
                    <button onClick={() => handleDelete(b.id, 'bank')} className="text-gray-400 hover:text-red-400 p-1 transition-colors">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card p-6 bg-navy-950 border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">
              {step === 1 ? `Add New ${modalType === 'card' ? 'Card' : 'Bank Account'}` : 'OTP Verification'}
            </h3>
            
            {step === 1 ? (
              <form onSubmit={handleInitiate} className="space-y-4">
                {modalType === 'card' ? (
                  <>
                    <select className="input-field text-xs bg-navy-950" value={cardData.card_type} onChange={e => setCardData({...cardData, card_type: e.target.value})}>
                      <option value="debit">Debit Card</option>
                      <option value="credit">Credit Card</option>
                    </select>
                    <input type="text" placeholder="Card Number (16 digits)" maxLength="16" required className="input-field text-xs" value={cardData.card_number} onChange={e => setCardData({...cardData, card_number: e.target.value})} />
                    <div className="flex gap-2">
                      <input type="text" placeholder="MM/YY" maxLength="5" required className="input-field text-xs" value={cardData.expiry_date} onChange={e => setCardData({...cardData, expiry_date: e.target.value})} />
                      <input type="password" placeholder="CVV" maxLength="3" required className="input-field text-xs" value={cardData.cvv} onChange={e => setCardData({...cardData, cvv: e.target.value})} />
                    </div>
                    <input type="text" placeholder="Cardholder Name" required className="input-field text-xs" value={cardData.cardholder_name} onChange={e => setCardData({...cardData, cardholder_name: e.target.value})} />
                  </>
                ) : (
                  <>
                    <input type="text" placeholder="Bank Name" required className="input-field text-xs" value={bankData.bank_name} onChange={e => setBankData({...bankData, bank_name: e.target.value})} />
                    <input type="text" placeholder="Account Number" required className="input-field text-xs" value={bankData.account_number} onChange={e => setBankData({...bankData, account_number: e.target.value})} />
                    <input type="text" placeholder={getBankCodeLabel(currency)} required className="input-field text-xs" value={bankData.routing_number} onChange={e => setBankData({...bankData, routing_number: e.target.value})} />
                  </>
                )}
                <div className="flex gap-4 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-outline py-2 text-xs">Cancel</button>
                  <button type="submit" disabled={loading} className="flex-1 btn-primary py-2 text-xs">Continue</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="space-y-4 text-center">
                <p className="text-xs text-gray-400 mb-4">An OTP was sent to your registered mobile number.</p>
                <input type="text" placeholder="Enter 6-digit OTP (try 123456)" maxLength="6" required className="input-field text-center font-mono text-lg tracking-[0.5em]" value={otp} onChange={e => setOtp(e.target.value)} />
                <div className="flex gap-4 mt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-outline py-2 text-xs">Cancel</button>
                  <button type="submit" disabled={loading} className="flex-1 btn-primary py-2 text-xs">Verify</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default LinkedAccounts
