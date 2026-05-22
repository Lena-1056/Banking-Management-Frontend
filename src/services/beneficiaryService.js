import api from './api'

const beneficiaryService = {
  list: async () => {
    const response = await api.get('/beneficiaries')
    return response.data
  },

  add: async (beneficiary_name, beneficiary_account, bank_name = 'Enterprise Bank') => {
    const response = await api.post('/beneficiaries/add', {
      beneficiary_name,
      beneficiary_account,
      bank_name,
    })
    return response.data
  },

  remove: async (id) => {
    const response = await api.delete(`/beneficiaries/remove/${id}`)
    return response.data
  },
}

export default beneficiaryService
