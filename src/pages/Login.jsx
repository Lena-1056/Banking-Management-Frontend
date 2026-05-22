import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setCredentials, setLoading } from '../store/slices/authSlice'
import authService from '../services/authService'
import toast from 'react-hot-toast'
import { FiEye, FiEyeOff } from 'react-icons/fi'

const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Reset Password State
  const [showResetModal, setShowResetModal] = useState(false)
  const [resetData, setResetData] = useState({
    email: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [isResetting, setIsResetting] = useState(false)

  // Force Change Password State
  const [showForceChangeModal, setShowForceChangeModal] = useState(false)
  const [tempAuthData, setTempAuthData] = useState(null)
  const [forceChangeData, setForceChangeData] = useState({
    newPassword: '',
    confirmPassword: ''
  })
  const [isForcingChange, setIsForcingChange] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields')
      return
    }

    setIsSubmitting(true)
    dispatch(setLoading(true))

    try {
      const data = await authService.login(formData.email, formData.password)
      
      if (data.user.requires_password_change) {
        // Temp save token for API interceptor
        localStorage.setItem('token', data.access_token)
        setTempAuthData(data)
        setShowForceChangeModal(true)
        return // Wait for forced password change
      }

      dispatch(setCredentials(data))
      toast.success(`Welcome back, ${data.user.full_name}!`)
      
      if (data.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Authentication failed. Please check credentials.'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
      dispatch(setLoading(false))
    }
  }

  const handleResetSubmit = async (e) => {
    e.preventDefault()
    if (!resetData.email || !resetData.newPassword || !resetData.confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }
    if (resetData.newPassword !== resetData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setIsResetting(true)
    try {
      await authService.resetPassword(resetData.email, resetData.newPassword)
      toast.success('Password successfully changed! You can now login.')
      setShowResetModal(false)
      setResetData({ email: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to reset password.'
      toast.error(typeof msg === 'string' ? msg : msg[0]?.msg || 'Validation error')
    } finally {
      setIsResetting(false)
    }
  }

  const handleForceChangeSubmit = async (e) => {
    e.preventDefault()
    if (!forceChangeData.newPassword || !forceChangeData.confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }
    if (forceChangeData.newPassword !== forceChangeData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (forceChangeData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    setIsForcingChange(true)
    try {
      // Use the temporary password from formData.password as the current password
      await authService.changePassword(formData.password, forceChangeData.newPassword)
      
      // Successfully changed, update Redux
      const updatedUser = { ...tempAuthData.user, requires_password_change: false }
      const finalAuthData = { ...tempAuthData, user: updatedUser }
      
      dispatch(setCredentials(finalAuthData))
      toast.success(`Password updated! Welcome, ${updatedUser.full_name}!`)
      setShowForceChangeModal(false)
      navigate('/admin')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to update password.'
      toast.error(typeof msg === 'string' ? msg : msg[0]?.msg || 'Validation error')
    } finally {
      setIsForcingChange(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-navy-955 relative px-6 overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-600/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px] animate-pulse-slow"></div>

      <div className="w-full max-w-md glass-card p-8 md:p-10 shadow-2xl relative z-10 border-white/5 bg-navy-900/60 backdrop-blur-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-primary-400 to-blue-500 bg-clip-text text-transparent mb-2">
            ENTERPRISE BANK
          </h1>
          <p className="text-sm text-gray-400">Sign in to manage your digital assets securely.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="text-xs text-primary-400 hover:text-primary-300 hover:underline"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="input-field pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white focus:outline-none"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary py-3 flex items-center justify-center"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              'Access Account'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center text-sm text-gray-400">
          New client?{' '}
          <Link to="/register" className="text-primary-400 hover:text-primary-300 hover:underline">
            Register Portal Account
          </Link>
        </div>
      </div>

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-navy-950 border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-2">Reset Password</h2>
            <p className="text-xs text-gray-400 mb-6">Enter your registered email and a new secure password.</p>
            
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={resetData.email}
                  onChange={(e) => setResetData({...resetData, email: e.target.value})}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={resetData.newPassword}
                  onChange={(e) => setResetData({...resetData, newPassword: e.target.value})}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={resetData.confirmPassword}
                  onChange={(e) => setResetData({...resetData, confirmPassword: e.target.value})}
                  className="input-field"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 btn-outline py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="flex-1 btn-primary py-2.5 text-xs flex justify-center items-center"
                >
                  {isResetting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Force Change Password Modal */}
      {showForceChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-navy-950 border border-red-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Action Required
            </h2>
            <p className="text-xs text-gray-400 mb-6 border-l-2 border-red-500 pl-3">
              For security reasons, you must change your temporary password before accessing the system.
            </p>
            
            <form onSubmit={handleForceChangeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  New Secure Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={forceChangeData.newPassword}
                  onChange={(e) => setForceChangeData({...forceChangeData, newPassword: e.target.value})}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={forceChangeData.confirmPassword}
                  onChange={(e) => setForceChangeData({...forceChangeData, confirmPassword: e.target.value})}
                  className="input-field"
                  required
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isForcingChange}
                  className="w-full btn-primary bg-red-600 hover:bg-red-700 shadow-red-500/20 py-2.5 text-sm flex justify-center items-center"
                >
                  {isForcingChange ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    'Set Password & Login'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Login
