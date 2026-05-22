import api from './api'

const cardService = {
  async initiateLink(type, mobile_number) {
    const response = await api.post(`/cards/initiate-link?type=${type}`, { mobile_number })
    return response.data
  },

  async verifyCard(ref_id, otp, data) {
    const response = await api.post(`/cards/verify-card?ref_id=${ref_id}&otp=${otp}`, data)
    return response.data
  },

  async verifyBank(ref_id, otp, data) {
    const response = await api.post(`/cards/verify-bank?ref_id=${ref_id}&otp=${otp}`, data)
    return response.data
  },

  async getCards() {
    const response = await api.get('/cards/cards')
    return response.data
  },

  async getBanks() {
    const response = await api.get('/cards/banks')
    return response.data
  },

  async deleteCard(id) {
    const response = await api.delete(`/cards/cards/${id}`)
    return response.data
  },

  async deleteBank(id) {
    const response = await api.delete(`/cards/banks/${id}`)
    return response.data
  }
}

export default cardService
