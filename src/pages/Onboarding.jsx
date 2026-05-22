import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '../services/authService'
import toast from 'react-hot-toast'
import { FiEye, FiEyeOff } from 'react-icons/fi'

const Onboarding = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.fullName || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields')
      return
    }

    if (formData.password.length < 8) {
      toast.error('Temporary password must be at least 8 characters')
      return
    }

    setIsSubmitting(true)

    try {
      await authService.onboardAdmin(
        formData.fullName,
        formData.email,
        formData.password
      )
      toast.success('Admin onboarded successfully! They can now login.')
      // Reset form
      setFormData({
        fullName: '',
        email: '',
        password: '',
      })
    } catch (err) {
      const msg = err.response?.data?.detail || 'Onboarding failed.'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-navy-955 relative px-6 py-12 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-red-600/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px] animate-pulse-slow"></div>

      <div className="w-full max-w-lg glass-card p-8 md:p-10 shadow-2xl relative z-10 border-white/5 bg-navy-900/60 backdrop-blur-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-red-400 to-blue-500 bg-clip-text text-transparent mb-2">
            INTERNAL ONBOARDING
          </h1>
          <p className="text-sm text-gray-400">Provision official System Administrator accounts.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="Jane Doe"
              value={formData.fullName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Official Bank Email *
            </label>
            <input
              type="email"
              name="email"
              placeholder="admin@ebank.com"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Temporary Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="AdminPass123!"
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
            <p className="text-xs text-gray-500 mt-2">
              The administrator will use this to login for the first time. They can change it in their Profile settings.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary py-3 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none bg-red-600 hover:bg-red-700 shadow-red-500/20"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              'Provision Admin Account'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center text-sm text-gray-400">
          Not onboarding staff?{' '}
          <Link to="/login" className="text-red-400 hover:text-red-300 hover:underline">
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Onboarding
