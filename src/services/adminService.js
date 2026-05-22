import api from './api'

const adminService = {
  getUsers: async (page = 1, perPage = 10, search = '') => {
    const response = await api.get('/admin/users', {
      params: { page, per_page: perPage, search },
    })
    return response.data
  },

  freezeUser: async (userId) => {
    const response = await api.put(`/admin/freeze/${userId}`)
    return response.data
  },

  unfreezeUser: async (userId) => {
    const response = await api.put(`/admin/unfreeze/${userId}`)
    return response.data
  },

  getTransactions: async (page = 1, perPage = 10, transactionType = '', transactionStatus = '') => {
    const params = { page, per_page: perPage }
    if (transactionType) params.transaction_type = transactionType
    if (transactionStatus) params.transaction_status = transactionStatus

    const response = await api.get('/admin/transactions', { params })
    return response.data
  },

  getAuditLogs: async (page = 1, perPage = 20, action = '', userId = '') => {
    const params = { page, per_page: perPage }
    if (action) params.action = action
    if (userId) params.user_id = userId

    const response = await api.get('/admin/audit-logs', { params })
    return response.data
  },

  getSuspiciousTransactions: async () => {
    const response = await api.get('/admin/suspicious-transactions')
    return response.data
  },

  getUserDetails: async (userId) => {
    const response = await api.get(`/admin/users/${userId}/details`)
    return response.data
  },
}

export default adminService
