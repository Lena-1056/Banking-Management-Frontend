import React, { useState, useEffect } from 'react'
import { FiDownload, FiSearch, FiRefreshCw, FiArrowUpRight, FiArrowDownLeft, FiFilter } from 'react-icons/fi'
import transactionService from '../services/transactionService'
import accountService from '../services/accountService'
import toast from 'react-hot-toast'

const Transactions = () => {
  const [transactions, setTransactions] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [primaryAccount, setPrimaryAccount] = useState(null)

  // Filter conditions
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
  })

  // Download statement modal states
  const [showDownloadModal, setShowDownloadModal] = useState(false)
  const [downloadRange, setDownloadRange] = useState({ start: '', end: '' })
  const [downloading, setDownloading] = useState(false)

  const syncPrimaryAccount = async () => {
    try {
      const acc = await accountService.getAccountDetails()
      setPrimaryAccount(acc)
    } catch (e) {
      console.error(e)
    }
  }

  const loadHistory = async () => {
    setLoading(true)
    try {
      const params = {
        page,
        per_page: 10,
      }
      if (filters.type) params.transaction_type = filters.type
      if (filters.status) params.transaction_status = filters.status
      if (filters.startDate) params.start_date = new Date(filters.startDate).toISOString()
      if (filters.endDate) params.end_date = new Date(filters.endDate).toISOString()
      if (filters.minAmount) params.min_amount = parseFloat(filters.minAmount)
      if (filters.maxAmount) params.max_amount = parseFloat(filters.maxAmount)

      const history = await transactionService.getHistory(params)
      setTransactions(history.transactions)
      setTotal(history.total)
      setTotalPages(history.total_pages)
    } catch (e) {
      toast.error('Failed to load transaction history logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    syncPrimaryAccount()
  }, [])

  useEffect(() => {
    loadHistory()
  }, [page])

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  const handleApplyFilters = (e) => {
    e.preventDefault()
    setPage(1)
    loadHistory()
  }

  const handleResetFilters = () => {
    setFilters({
      type: '',
      status: '',
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: '',
    })
    setPage(1)
    toast.success('Filters cleared')
  }

  const triggerPDFDownload = async (e) => {
    e.preventDefault()
    setDownloading(true)
    try {
      const start = downloadRange.start ? new Date(downloadRange.start).toISOString() : null
      const end = downloadRange.end ? new Date(downloadRange.end).toISOString() : null

      const blob = await transactionService.downloadStatement(start, end)
      const fileUrl = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
      
      const link = document.createElement('a')
      link.href = fileUrl
      link.setAttribute('download', `statement_${primaryAccount?.account_number || 'account'}_${new Date().toISOString().slice(0,10)}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      
      toast.success('Account statement downloaded')
      setShowDownloadModal(false)
    } catch (err) {
      toast.error('Failed to generate PDF statement')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Transaction History</h1>
          <p className="text-sm text-gray-400">Audit, search, and download your banking ledger records.</p>
        </div>
        <button
          onClick={() => setShowDownloadModal(true)}
          className="btn-primary py-2.5 px-5 flex items-center gap-2 self-start md:self-auto"
        >
          <FiDownload />
          <span>Export E-Statement</span>
        </button>
      </div>

      {/* Filter panel */}
      <form onSubmit={handleApplyFilters} className="glass-card p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 items-end">
        <div className="col-span-2 lg:col-span-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            Start Date
          </label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="input-field py-2 text-xs"
          />
        </div>

        <div className="col-span-2 lg:col-span-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            End Date
          </label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="input-field py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            Type
          </label>
          <select
            name="type"
            value={filters.type}
            onChange={handleFilterChange}
            className="input-field py-2 text-xs bg-navy-950"
          >
            <option value="">All</option>
            <option value="transfer">Transfer</option>
            <option value="deposit">Deposit</option>
            <option value="withdrawal">Withdrawal</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            Status
          </label>
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="input-field py-2 text-xs bg-navy-950"
          >
            <option value="">All</option>
            <option value="success">Success</option>
            <option value="flagged">Flagged</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="col-span-2 md:col-span-1 lg:col-span-1 flex gap-2 w-full">
          <button
            type="submit"
            className="flex-1 btn-primary py-2.5 px-3 flex items-center justify-center text-xs"
            title="Search"
          >
            <FiSearch className="mr-1" /> Find
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className="btn-outline py-2.5 px-3 flex items-center justify-center text-xs"
            title="Reset"
          >
            <FiRefreshCw />
          </button>
        </div>
      </form>

      {/* Ledger Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-20 text-gray-500 text-sm">
            No transaction records matched your search parameters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="table-header">Reference</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Sender Acc</th>
                  <th className="table-header">Receiver Acc</th>
                  <th className="table-header">Remarks</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((txn) => {
                  const isDebit = txn.sender_account_number === primaryAccount?.account_number
                  return (
                    <tr key={txn.id} className="hover:bg-white/5 transition-all duration-200">
                      <td className="table-cell font-semibold font-mono text-white text-xs">{txn.reference_number}</td>
                      <td className="table-cell">
                        {new Date(txn.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="table-cell font-mono text-xs">{txn.sender_account_number || 'External'}</td>
                      <td className="table-cell font-mono text-xs">{txn.receiver_account_number || 'External'}</td>
                      <td className="table-cell max-w-[150px] truncate" title={txn.remarks}>
                        {txn.remarks || 'N/A'}
                      </td>
                      <td className="table-cell">
                        <span className={`badge uppercase font-bold text-[10px] ${
                          txn.transaction_status === 'success'
                            ? 'badge-success'
                            : txn.transaction_status === 'flagged'
                            ? 'badge-warning'
                            : 'badge-danger'
                        }`}>
                          {txn.transaction_status}
                        </span>
                      </td>
                      <td className={`table-cell text-right font-extrabold ${isDebit ? 'text-danger-400' : 'text-success-400'}`}>
                        {new Intl.NumberFormat(undefined, { style: 'currency', currency: primaryAccount?.currency || 'USD', signDisplay: 'always' }).format(isDebit ? -txn.amount : txn.amount)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-white/5 border-t border-white/5">
            <span className="text-xs text-gray-400 font-semibold">
              Showing page {page} of {totalPages} ({total} entries)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="btn-outline py-1 px-3 text-xs disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="btn-outline py-1 px-3 text-xs disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Statement Export Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={triggerPDFDownload} className="w-full max-w-md glass-card p-6 bg-navy-950 border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Export Account Statement</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  From Date
                </label>
                <input
                  type="date"
                  name="start"
                  value={downloadRange.start}
                  onChange={(e) => setDownloadRange({ ...downloadRange, start: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  To Date
                </label>
                <input
                  type="date"
                  name="end"
                  value={downloadRange.end}
                  onChange={(e) => setDownloadRange({ ...downloadRange, end: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setShowDownloadModal(false)}
                className="flex-1 btn-outline py-2.5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={downloading}
                className="flex-1 btn-primary py-2.5 flex items-center justify-center gap-2"
              >
                {downloading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <FiDownload />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Transactions
