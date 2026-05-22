import api from './api'

const accountService = {
  getAccountDetails: async () => {
    const response = await api.get('/account/details')
    return response.data
  },

  getBalance: async () => {
    const response = await api.get('/account/balance')
    return response.data
  },

  getProfile: async () => {
    const response = await api.get('/account/profile')
    return response.data
  },

  updateProfile: async (data) => {
    const response = await api.put('/account/profile', data)
    return response.data
  },

  updateCurrency: async (currency) => {
    const response = await api.put('/account/currency', { currency })
    return response.data
  },

  uploadAvatar: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/account/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

export default accountService
