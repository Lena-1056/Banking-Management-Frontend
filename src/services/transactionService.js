import api from './api'

const transactionService = {
  transfer: async (receiver_account_number, amount, remarks) => {
    const response = await api.post('/transactions/transfer', {
      receiver_account_number,
      amount,
      remarks,
    })
    return response.data
  },

  deposit: async (amount, remarks) => {
    const response = await api.post('/transactions/deposit', {
      amount,
      remarks,
    })
    return response.data
  },

  upiTransfer: async (upi_id, amount, remarks) => {
    const response = await api.post('/transactions/upi-transfer', {
      upi_id,
      amount,
      remarks,
    })
    return response.data
  },

  getHistory: async (params = {}) => {
    const response = await api.get('/transactions/history', { params })
    return response.data
  },

  getTransaction: async (id) => {
    const response = await api.get(`/transactions/${id}`)
    return response.data
  },

  downloadStatement: async (startDate = null, endDate = null) => {
    const params = {}
    if (startDate) params.start_date = startDate
    if (endDate) params.end_date = endDate

    const response = await api.get('/transactions/statement', {
      params,
      responseType: 'blob',
    })
    return response.data
  },
}

export default transactionService
