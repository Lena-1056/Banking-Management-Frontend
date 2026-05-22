import React, { useState, useEffect } from 'react'
import {
  FiUsers,
  FiActivity,
  FiShield,
  FiAlertTriangle,
  FiSlash,
  FiCheckCircle,
  FiSearch,
  FiRefreshCw,
  FiX,
  FiCreditCard,
  FiBriefcase
} from 'react-icons/fi'
import adminService from '../services/adminService'
import accountService from '../services/accountService'
import toast from 'react-hot-toast'
import { convertCurrency } from '../utils/currency'

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users')
  const [loading, setLoading] = useState(true)

  // Users Tab States
  const [users, setUsers] = useState([])
  const [userPage, setUserPage] = useState(1)
  const [userTotalPages, setUserTotalPages] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  // Transactions Tab States
  const [txns, setTxns] = useState([])
  const [txnPage, setTxnPage] = useState(1)
  const [txnTotalPages, setTxnTotalPages] = useState(0)

  // Audit Logs Tab States
  const [logs, setLogs] = useState([])
  const [logPage, setLogPage] = useState(1)
  const [logTotalPages, setLogTotalPages] = useState(0)

  // Suspicious/Flagged Transactions State
  const [suspiciousTxns, setSuspiciousTxns] = useState([])

  // User Details Modal State
  const [showUserModal, setShowUserModal] = useState(false)
  const [selectedUserDetails, setSelectedUserDetails] = useState(null)
  const [loadingUserDetails, setLoadingUserDetails] = useState(false)

  // Preferred Admin Currency
  const [currency, setCurrency] = useState('USD')

  const formatCurrency = (amount) => {
    const convertedAmount = convertCurrency(amount, 'USD', currency || 'USD')
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2
    }).format(convertedAmount)
  }

  const loadTabContent = async () => {
    setLoading(true)
    try {
      try {
        const bal = await accountService.getBalance()
        if (bal && bal.currency) {
          setCurrency(bal.currency)
        }
      } catch (e) {}

      if (activeTab === 'users') {
        const data = await adminService.getUsers(userPage, 10, searchQuery)
        setUsers(data.users)
        setUserTotalPages(data.total_pages)
      } else if (activeTab === 'transactions') {
        const data = await adminService.getTransactions(txnPage, 10)
        setTxns(data.transactions)
        setTxnTotalPages(data.total_pages)
      } else if (activeTab === 'logs') {
        const data = await adminService.getAuditLogs(logPage, 15)
        setLogs(data.logs)
        setLogTotalPages(data.total_pages)
      } else if (activeTab === 'suspicious') {
        const data = await adminService.getSuspiciousTransactions()
        setSuspiciousTxns(data)
      }
    } catch (e) {
      toast.error('Failed to load administrative logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTabContent()
  }, [activeTab, userPage, txnPage, logPage])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setUserPage(1)
    loadTabContent()
  }

  const handleFreezeToggle = async (userId, currentStatus) => {
    const action = currentStatus === 'frozen' ? 'unfreeze' : 'freeze'
    if (!window.confirm(`Are you sure you want to ${action} this user's account?`)) {
      return
    }

    const toastId = toast.loading(`Executing account ${action}...`)
    try {
      if (currentStatus === 'frozen') {
        await adminService.unfreezeUser(userId)
        toast.success('User account unfrozen successfully', { id: toastId })
      } else {
        await adminService.freezeUser(userId)
        toast.error('User account frozen and locked', { id: toastId })
      }
      loadTabContent()
    } catch (e) {
      toast.error(`Failed to toggle account freeze`, { id: toastId })
    }
  }

  const handleUserRowClick = async (userId) => {
    setShowUserModal(true)
    setLoadingUserDetails(true)
    try {
      const details = await adminService.getUserDetails(userId)
      setSelectedUserDetails(details)
    } catch (e) {
      toast.error('Failed to load user details')
      setShowUserModal(false)
    } finally {
      setLoadingUserDetails(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FiShield className="text-primary-400" /> Admin Command Dashboard
        </h1>
        <p className="text-sm text-gray-400">Perform security audits, inspect fraud reports, and freeze user accounts.</p>
      </div>

      {/* Admin Tab Controls */}
      <div className="flex border-b border-white/5 space-x-2">
        {[
          { id: 'users', label: 'User Directory', icon: <FiUsers /> },
          { id: 'transactions', label: 'Global Ledger', icon: <FiActivity /> },
          { id: 'logs', label: 'Security Trail', icon: <FiShield /> },
          { id: 'suspicious', label: 'Fraud Center', icon: <FiAlertTriangle /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
              activeTab === tab.id
                ? 'border-primary-500 text-white bg-white/5'
                : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Area Container */}
      <div className="glass-card p-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : (
          <div>
            {/* 1. USERS LIST TAB */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <form onSubmit={handleSearchSubmit} className="flex gap-3 max-w-md">
                  <input
                    type="text"
                    placeholder="Search by full name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field py-2 text-xs"
                  />
                  <button type="submit" className="btn-primary py-2 px-4 text-xs flex items-center">
                    <FiSearch className="mr-1" /> Search
                  </button>
                </form>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="table-header">Name</th>
                        <th className="table-header">Email</th>
                        <th className="table-header">Role</th>
                        <th className="table-header">Status</th>
                        <th className="table-header">Registered</th>
                        <th className="table-header text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr 
                          key={u.id} 
                          className="hover:bg-white/5 transition-all cursor-pointer"
                          onClick={() => handleUserRowClick(u.id)}
                        >
                          <td className="table-cell font-semibold text-white">{u.full_name}</td>
                          <td className="table-cell font-mono text-xs">{u.email}</td>
                          <td className="table-cell capitalize text-xs">{u.role}</td>
                          <td className="table-cell">
                            <span className={`badge uppercase font-bold text-[10px] ${
                              u.status === 'active' ? 'badge-success' : 'badge-danger'
                            }`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="table-cell text-xs">
                            {new Date(u.created_at).toLocaleDateString()}
                          </td>
                          <td className="table-cell text-right">
                            {u.role !== 'admin' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleFreezeToggle(u.id, u.status)
                                }}
                                className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 ml-auto transition-all ${
                                  u.status === 'active'
                                    ? 'bg-danger-500/10 text-danger-400 hover:bg-danger-500 hover:text-white'
                                    : 'bg-success-500/10 text-success-400 hover:bg-success-500 hover:text-white'
                                }`}
                              >
                                {u.status === 'active' ? (
                                  <>
                                    <FiSlash /> Freeze
                                  </>
                                ) : (
                                  <>
                                    <FiCheckCircle /> Unfreeze
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {userTotalPages > 1 && (
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-xs text-gray-500">Page {userPage} of {userTotalPages}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setUserPage(Math.max(1, userPage - 1))}
                        disabled={userPage === 1}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Prev
                      </button>
                      <button
                        onClick={() => setUserPage(Math.min(userTotalPages, userPage + 1))}
                        disabled={userPage === userTotalPages}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. TRANSACTIONS TAB */}
            {activeTab === 'transactions' && (
              <div className="space-y-6">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="table-header">Reference</th>
                        <th className="table-header">Date</th>
                        <th className="table-header">Sender</th>
                        <th className="table-header">Receiver</th>
                        <th className="table-header">Remarks</th>
                        <th className="table-header">Status</th>
                        <th className="table-header text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {txns.map((t) => (
                        <tr key={t.id}>
                          <td className="table-cell font-mono text-xs font-semibold text-white">{t.reference_number}</td>
                          <td className="table-cell text-xs">{new Date(t.created_at).toLocaleString()}</td>
                          <td className="table-cell font-mono text-xs">{t.sender_account_number || 'External'}</td>
                          <td className="table-cell font-mono text-xs">{t.receiver_account_number}</td>
                          <td className="table-cell text-xs truncate max-w-[120px]">{t.remarks || 'N/A'}</td>
                          <td className="table-cell">
                            <span className={`badge uppercase font-bold text-[9px] ${
                              t.transaction_status === 'success'
                                ? 'badge-success'
                                : t.transaction_status === 'flagged'
                                ? 'badge-warning'
                                : 'badge-danger'
                            }`}>
                              {t.transaction_status}
                            </span>
                          </td>
                          <td className="table-cell text-right font-bold text-white">
                            {formatCurrency(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {txnTotalPages > 1 && (
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-xs text-gray-500">Page {txnPage} of {txnTotalPages}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setTxnPage(Math.max(1, txnPage - 1))}
                        disabled={txnPage === 1}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Prev
                      </button>
                      <button
                        onClick={() => setTxnPage(Math.min(txnTotalPages, txnPage + 1))}
                        disabled={txnPage === txnTotalPages}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. SECURITY AUDIT LOGS TAB */}
            {activeTab === 'logs' && (
              <div className="space-y-6">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px]">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="table-header">Timestamp</th>
                        <th className="table-header">Event Action</th>
                        <th className="table-header">Account Email</th>
                        <th className="table-header">IP Address</th>
                        <th className="table-header">User Agent</th>
                        <th className="table-header">Details JSON</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {logs.map((log) => (
                        <tr key={log.id} className="hover:bg-white/5 transition-all text-xs">
                          <td className="table-cell font-mono text-[11px] text-gray-400">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="table-cell font-semibold text-white capitalize">
                            {log.action.replace(/_/g, ' ')}
                          </td>
                          <td className="table-cell font-mono text-gray-300">{log.user_email || 'System'}</td>
                          <td className="table-cell font-mono text-[11px]">{log.ip_address || 'unknown'}</td>
                          <td className="table-cell max-w-[150px] truncate text-gray-500" title={log.user_agent}>
                            {log.user_agent}
                          </td>
                          <td className="table-cell max-w-[200px] truncate font-mono text-[10px] text-primary-300">
                            {JSON.stringify(log.details)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {logTotalPages > 1 && (
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-xs text-gray-500">Page {logPage} of {logTotalPages}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setLogPage(Math.max(1, logPage - 1))}
                        disabled={logPage === 1}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Prev
                      </button>
                      <button
                        onClick={() => setLogPage(Math.min(logTotalPages, logPage + 1))}
                        disabled={logPage === logTotalPages}
                        className="btn-outline py-1 px-3 text-xs disabled:opacity-30"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. SUSPICIOUS ACTIVITIES TAB */}
            {activeTab === 'suspicious' && (
              <div className="space-y-6">
                {suspiciousTxns.length === 0 ? (
                  <div className="text-center py-20 text-sm text-gray-500">
                    No suspicious transactions flagged at this time.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {suspiciousTxns.map((s) => (
                      <div
                        key={s.id}
                        className="p-5 rounded-2xl bg-warning-500/5 border border-warning-500/20 shadow-lg relative flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-xs font-mono font-bold text-warning-400">
                              {s.reference_number}
                            </span>
                            <span className="badge bg-warning-500/20 text-warning-400 text-[10px] uppercase font-bold tracking-wider">
                              Flagged
                            </span>
                          </div>

                          <div className="text-lg font-bold text-white mb-2">
                            {formatCurrency(s.amount)}
                          </div>

                          <div className="space-y-1.5 text-xs text-gray-400 border-t border-white/5 pt-3">
                            <div className="flex justify-between">
                              <span>Sender:</span>
                              <span className="text-white font-medium">{s.sender_name} ({s.sender_account_number})</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Receiver:</span>
                              <span className="text-white font-medium">{s.receiver_name} ({s.receiver_account_number})</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Created At:</span>
                              <span className="text-white">{new Date(s.created_at).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* Fraud reasons list */}
                        <div className="bg-white/5 border border-white/5 rounded-xl p-3 mt-4 text-xs">
                          <span className="text-[10px] font-bold text-warning-400 uppercase tracking-wider block mb-1">
                            Flag Trigger Reasons:
                          </span>
                          <ul className="list-disc pl-4 space-y-1 text-gray-300">
                            {s.reasons?.map((reason, index) => (
                              <li key={index}>{reason}</li>
                            )) || <li>Large transaction flagged by security velocity rule.</li>}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-navy-950 border border-white/10 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FiUsers className="text-primary-400" /> User Profile Details
              </h2>
              <button 
                onClick={() => { setShowUserModal(false); setSelectedUserDetails(null); }}
                className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-all"
              >
                <FiX />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar">
              {loadingUserDetails || !selectedUserDetails ? (
                <div className="flex justify-center py-20">
                  <span className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="glass-card p-4">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Name</p>
                      <p className="font-semibold text-white text-sm">{selectedUserDetails.user.full_name}</p>
                    </div>
                    <div className="glass-card p-4">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Email</p>
                      <p className="font-mono text-white text-xs">{selectedUserDetails.user.email}</p>
                    </div>
                    <div className="glass-card p-4">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Phone</p>
                      <p className="font-mono text-white text-xs">{selectedUserDetails.masked_phone}</p>
                    </div>
                    <div className="glass-card p-4 border border-primary-500/30 bg-primary-900/10">
                      <p className="text-[10px] text-primary-400 uppercase font-bold tracking-wider mb-1">Total Balance</p>
                      <p className="font-bold text-white text-base">{formatCurrency(selectedUserDetails.total_balance)}</p>
                    </div>
                  </div>

                  {/* Internal Accounts */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
                      <FiBriefcase className="text-primary-400" /> Enterprise Bank Accounts
                    </h3>
                    {selectedUserDetails.accounts.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No internal accounts found.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedUserDetails.accounts.map(acc => (
                          <div key={acc.id} className="glass-card p-4 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">{acc.account_type} ACCOUNT</p>
                              <p className="font-mono text-white text-sm">{acc.account_number}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-primary-400">{formatCurrency(parseFloat(acc.balance))}</p>
                              <p className="text-[10px] text-gray-500">{acc.currency}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* External Bank Accounts */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
                      <FiBriefcase className="text-success-400" /> Linked External Banks
                    </h3>
                    {selectedUserDetails.external_accounts.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No linked external banks.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedUserDetails.external_accounts.map(ext => (
                          <div key={ext.id} className="glass-card p-4 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">{ext.bank_name}</p>
                              <p className="font-mono text-white text-sm">{ext.account_number}</p>
                            </div>
                            <span className="badge badge-success text-[9px] uppercase">Verified</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Linked Cards */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
                      <FiCreditCard className="text-warning-400" /> Linked Cards
                    </h3>
                    {selectedUserDetails.cards.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No linked cards.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedUserDetails.cards.map(card => (
                          <div key={card.id} className="glass-card p-4 flex justify-between items-center">
                            <div>
                              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">{card.card_type}</p>
                              <p className="font-mono text-white text-sm">{card.card_number}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400">Exp</p>
                              <p className="font-mono text-gray-300 text-xs">{card.expiry_date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
