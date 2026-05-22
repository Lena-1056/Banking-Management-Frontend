import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setCredentials, setLoading } from '../store/slices/authSlice'
import authService from '../services/authService'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiEye, FiEyeOff } from 'react-icons/fi'

const Register = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Password strength checklist
  const [strength, setStrength] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    digit: false,
    special: false,
  })

  useEffect(() => {
    const pw = formData.password
    setStrength({
      length: pw.length >= 8,
      uppercase: /[A-Z]/.test(pw),
      lowercase: /[a-z]/.test(pw),
      digit: /[0-9]/.test(pw),
      special: /[^A-Za-z0-9]/.test(pw),
    })
  }, [formData.password])

  const isPasswordValid = Object.values(strength).every(Boolean)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.fullName || !formData.email || !formData.password) {
      toast.error('Please fill in required fields')
      return
    }

    if (!isPasswordValid) {
      toast.error('Password does not meet cybersecurity requirements')
      return
    }

    setIsSubmitting(true)
    dispatch(setLoading(true))

    try {
      const data = await authService.register(
        formData.fullName,
        formData.email,
        formData.phone || null,
        formData.password
      )
      dispatch(setCredentials(data))
      toast.success('Registration successful! Starter funds credited.')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Try again.'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
      dispatch(setLoading(false))
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-navy-955 relative px-6 py-12 overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-600/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px] animate-pulse-slow"></div>

      <div className="w-full max-w-lg glass-card p-8 md:p-10 shadow-2xl relative z-10 border-white/5 bg-navy-900/60 backdrop-blur-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-primary-400 to-blue-500 bg-clip-text text-transparent mb-2">
            PORTAL REGISTRATION
          </h1>
          <p className="text-sm text-gray-400">Open a digital savings account instantly.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="John Doe"
              value={formData.fullName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Email Address *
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
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="+1234567890"
              value={formData.phone}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Security Password *
            </label>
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

            {/* Premium Strength Checker */}
            <div className="mt-3 bg-white/5 border border-white/5 rounded-lg p-3.5 space-y-2 text-xs">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Password requirements:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-400">
                <span className={`flex items-center gap-1.5 ${strength.length ? 'text-success-400' : ''}`}>
                  {strength.length ? <FiCheck /> : <FiX />} At least 8 characters
                </span>
                <span className={`flex items-center gap-1.5 ${strength.uppercase ? 'text-success-400' : ''}`}>
                  {strength.uppercase ? <FiCheck /> : <FiX />} One uppercase letter
                </span>
                <span className={`flex items-center gap-1.5 ${strength.lowercase ? 'text-success-400' : ''}`}>
                  {strength.lowercase ? <FiCheck /> : <FiX />} One lowercase letter
                </span>
                <span className={`flex items-center gap-1.5 ${strength.digit ? 'text-success-400' : ''}`}>
                  {strength.digit ? <FiCheck /> : <FiX />} One digit [0-9]
                </span>
                <span className={`flex items-center gap-1.5 ${strength.special ? 'text-success-400' : ''}`}>
                  {strength.special ? <FiCheck /> : <FiX />} One special character
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isPasswordValid}
            className="w-full btn-primary py-3 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              'Create Online Account'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center text-sm text-gray-400">
          Already registered?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 hover:underline">
            Login here
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register
