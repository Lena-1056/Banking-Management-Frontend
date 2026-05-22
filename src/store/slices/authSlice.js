import { createSlice } from '@reduxjs/toolkit'

const token = localStorage.getItem('token')
const refreshToken = localStorage.getItem('refreshToken')
const userJson = localStorage.getItem('user')

const initialState = {
  user: userJson ? JSON.parse(userJson) : null,
  token: token || null,
  refreshToken: refreshToken || null,
  isAuthenticated: !!token,
  isLoading: false,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setCredentials: (state, action) => {
      const { user, access_token, refresh_token } = action.payload
      state.user = user
      state.token = access_token
      state.refreshToken = refresh_token
      state.isAuthenticated = true
      state.isLoading = false

      localStorage.setItem('token', access_token)
      localStorage.setItem('refreshToken', refresh_token)
      localStorage.setItem('user', JSON.stringify(user))
    },
    updateUser: (state, action) => {
      state.user = action.payload
      localStorage.setItem('user', JSON.stringify(action.payload))
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.isLoading = false

      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
    },
  },
})

export const { setLoading, setCredentials, updateUser, logout } = authSlice.actions
export default authSlice.reducer
