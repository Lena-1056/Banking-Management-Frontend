import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiBell, FiMenu, FiChevronDown, FiUser, FiLogOut, FiCheck } from 'react-icons/fi'
import { logout } from '../store/slices/authSlice'
import { setNotifications, markNotificationRead } from '../store/slices/notificationSlice'
import notificationService from '../services/notificationService'
import authService from '../services/authService'
import accountService from '../services/accountService'
import toast from 'react-hot-toast'

const Navbar = ({ toggleSidebar }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const { notifications, unreadCount } = useSelector((state) => state.notifications)

  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false)
  
  const [currency, setCurrency] = useState('USD')

  const profileRef = useRef(null)
  const notificationRef = useRef(null)

  // Fetch initial data
  const fetchInitialData = async () => {
    if (!user) return
    try {
      const data = await notificationService.list()
      dispatch(setNotifications(data))
      const bal = await accountService.getBalance()
      if (bal && bal.currency) {
        setCurrency(bal.currency)
      }
    } catch (e) {
      console.error('Failed to load initial data')
    }
  }

  const fetchNotificationsOnly = async () => {
    if (!user) return
    try {
      const data = await notificationService.list()
      dispatch(setNotifications(data))
    } catch (e) {}
  }

  useEffect(() => {
    fetchInitialData()
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchNotificationsOnly, 30000)
    return () => clearInterval(interval)
  }, [user])

  // Handle outside clicks to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileDropdown(false)
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotificationDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      dispatch(markNotificationRead(id))
      toast.success('Notification marked as read')
    } catch (e) {
      toast.error('Failed to update notification')
    }
  }

  const handleCurrencyChange = async (e) => {
    const newCurr = e.target.value
    setCurrency(newCurr)
    try {
      await accountService.updateCurrency(newCurr)
      toast.success('Currency updated. Please refresh to see changes.', { duration: 4000 })
    } catch (err) {
      toast.error('Failed to update currency')
    }
  }

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch (e) {
      // Ignore API errors
    } finally {
      dispatch(logout())
      toast.success('Successfully logged out')
      navigate('/login')
    }
  }

  return (
    <nav className="fixed top-0 z-50 w-full bg-navy-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 text-gray-400 hover:text-white lg:hidden rounded-lg hover:bg-white/5 transition-all duration-300"
        >
          <FiMenu className="text-2xl" />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-primary-400 to-blue-600 bg-clip-text text-transparent">
            ENTERPRISE BANK
          </span>
          <span className="hidden sm:inline-block border border-primary-500/30 bg-primary-600/10 text-[10px] uppercase font-bold text-primary-400 px-2 py-0.5 rounded">
            Portal
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {/* Currency Dropdown */}
        <select 
          value={currency} 
          onChange={handleCurrencyChange}
          className="bg-white/10 text-white text-xs border border-white/20 rounded px-2 py-1 outline-none focus:border-primary-500"
        >
          <option value="USD" className="text-black">USD</option>
          <option value="EUR" className="text-black">EUR</option>
          <option value="GBP" className="text-black">GBP</option>
          <option value="INR" className="text-black">INR</option>
        </select>

        {/* Notification Bell Panel */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
            className="relative p-2.5 text-gray-400 hover:text-white rounded-full hover:bg-white/5 transition-all duration-300 active:scale-95"
          >
            <FiBell className="text-xl" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-danger-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotificationDropdown && (
            <div className="absolute right-0 mt-3 w-80 max-h-96 overflow-y-auto glass-card bg-navy-950 py-2 shadow-2xl animate-fade-in divide-y divide-white/5">
              <div className="px-4 py-2 flex items-center justify-between text-xs font-semibold text-gray-300">
                <span>Alert Notifications</span>
                <span>{unreadCount} unread</span>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-gray-500">
                    No notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => !notif.is_read && handleMarkAsRead(notif.id)}
                      className={`px-4 py-3 flex flex-col gap-1 hover:bg-white/5 transition-all duration-300 ${
                        !notif.is_read ? 'bg-primary-600/5 cursor-pointer' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleMarkAsRead(notif.id); }}
                            className="p-0.5 text-primary-400 hover:text-success-400 rounded transition-all duration-200"
                            title="Mark as read"
                          >
                            <FiCheck className="text-sm" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 leading-snug">
                        {notif.message}
                      </p>
                      <span className="text-[9px] text-gray-500 self-end">
                        {new Date(notif.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Account Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center gap-2.5 p-1.5 rounded-full hover:bg-white/5 transition-all duration-300"
          >
            {user?.avatar_url ? (
              <img
                src={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${user.avatar_url}`}
                alt="Avatar"
                className="w-8 h-8 rounded-full object-cover border border-white/10"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-bold uppercase text-sm">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
            )}
            <span className="hidden md:inline-block text-sm font-semibold text-gray-300">
              {user?.full_name}
            </span>
            <FiChevronDown className="text-gray-400 text-sm" />
          </button>

          {showProfileDropdown && (
            <div className="absolute right-0 mt-3 w-48 glass-card bg-navy-950 py-2 shadow-2xl animate-fade-in">
              <Link
                to="/profile"
                onClick={() => setShowProfileDropdown(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200"
              >
                <FiUser className="text-base" />
                <span>My Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-danger-400 hover:text-white hover:bg-danger-600/10 transition-all duration-200"
              >
                <FiLogOut className="text-base" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
