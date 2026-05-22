import api from './api'

const notificationService = {
  list: async () => {
    const response = await api.get('/notifications')
    return response.data
  },

  markAsRead: async (id) => {
    const response = await api.put(`/notifications/read/${id}`)
    return response.data
  },
}

export default notificationService
