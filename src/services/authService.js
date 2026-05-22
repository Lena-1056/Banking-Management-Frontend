import api from './api'

const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  register: async (full_name, email, phone, password) => {
    const response = await api.post('/auth/register', {
      full_name,
      email,
      phone,
      password,
    })
    return response.data
  },

  onboardAdmin: async (full_name, email, password) => {
    const response = await api.post('/auth/onboard-admin', {
      full_name,
      email,
      password,
    })
    return response.data
  },

  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    })
    return response.data
  },

  resetPassword: async (email, newPassword) => {
    const response = await api.post('/auth/reset-password', {
      email,
      new_password: newPassword,
    })
    return response.data
  },
}

export default authService
