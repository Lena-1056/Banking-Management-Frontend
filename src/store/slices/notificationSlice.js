import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
}

export const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotificationsLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setNotifications: (state, action) => {
      const { notifications, unread_count } = action.payload
      state.notifications = notifications
      state.unreadCount = unread_count
      state.isLoading = false
    },
    markNotificationRead: (state, action) => {
      const notificationId = action.payload
      const notif = state.notifications.find((n) => n.id === notificationId)
      if (notif && !notif.is_read) {
        notif.is_read = true
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload)
      if (!action.payload.is_read) {
        state.unreadCount += 1
      }
    },
  },
})

export const {
  setNotificationsLoading,
  setNotifications,
  markNotificationRead,
  addNotification,
} = notificationSlice.actions
export default notificationSlice.reducer
