import React, { useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiUser, FiCamera, FiKey, FiLock, FiPhone } from 'react-icons/fi'
import { updateUser } from '../store/slices/authSlice'
import accountService from '../services/accountService'
import authService from '../services/authService'
import toast from 'react-hot-toast'
import LinkedAccounts from '../components/LinkedAccounts'

const Profile = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  const fileInputRef = useRef(null)

  // Personal Info Form
  const [phone, setPhone] = useState(user?.phone || '')
  const [updatingProfile, setUpdatingProfile] = useState(false)

  // Password Change Form
  const [pwData, setPwData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [changingPassword, setChangingPassword] = useState(false)

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const toastId = toast.loading('Uploading avatar...')
    try {
      const updatedUser = await accountService.uploadAvatar(file)
      dispatch(updateUser(updatedUser))
      toast.success('Avatar image updated', { id: toastId })
    } catch (err) {
      toast.error('Failed to upload image. Verify format is JPG/PNG.', { id: toastId })
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setUpdatingProfile(true)
    try {
      const updated = await accountService.updateProfile({ phone })
      dispatch(updateUser(updated))
      toast.success('Personal profile details synced successfully')
    } catch (err) {
      toast.error('Failed to update profile settings')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwData.newPassword !== pwData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    setChangingPassword(true)
    try {
      await authService.changePassword(pwData.currentPassword, pwData.newPassword)
      toast.success('Password updated successfully')
      setPwData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      const msg = err.response?.data?.detail || 'Incorrect current password.'
      toast.error(msg)
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
        <p className="text-sm text-gray-400">Configure personal configurations and security keys.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Avatar update card */}
        <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
          <div className="relative group cursor-pointer mb-4" onClick={handleAvatarClick}>
            {user?.avatar_url ? (
              <img
                src={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${user.avatar_url}`}
                alt="Profile Avatar"
                className="w-24 h-24 rounded-full object-cover border-2 border-primary-500 group-hover:opacity-75 transition-all duration-300"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary-600/10 border-2 border-dashed border-primary-500/30 flex items-center justify-center text-primary-400 font-extrabold uppercase text-2xl group-hover:bg-primary-600/20 transition-all duration-300">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <FiCamera className="text-white text-lg" />
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              className="hidden"
              accept="image/*"
            />
          </div>

          <h3 className="text-sm font-bold text-white">{user?.full_name}</h3>
          <span className="text-xs text-gray-500 font-mono mt-0.5">{user?.email}</span>
          <span className="badge bg-primary-500/10 text-primary-400 text-[10px] uppercase font-bold tracking-wider mt-3">
            {user?.role} Account
          </span>
        </div>

        {/* Configurations form fields columns */}
        <div className="md:col-span-2 space-y-8">
          {/* General profile info */}
          <div className="glass-card p-6 md:p-8">
            <h2 className="text-base font-bold text-white mb-6 flex items-center gap-2">
              <FiUser className="text-primary-400" /> Account Attributes
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Full Name (Read Only)
                  </label>
                  <input
                    type="text"
                    value={user?.full_name || ''}
                    disabled
                    className="input-field opacity-60 cursor-not-allowed text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Email Address (Read Only)
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="input-field opacity-60 cursor-not-allowed text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  placeholder="+1234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={updatingProfile}
                className="btn-primary py-2.5 px-4 text-xs flex items-center justify-center gap-2 self-start"
              >
                <FiPhone />
                <span>Save Contact Details</span>
              </button>
            </form>
          </div>

          {/* Credentials change password card */}
          <div className="glass-card p-6 md:p-8">
            <h2 className="text-base font-bold text-white mb-6 flex items-center gap-2">
              <FiKey className="text-warning-400" /> Security Access Password
            </h2>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={pwData.currentPassword}
                  onChange={(e) => setPwData({ ...pwData, currentPassword: e.target.value })}
                  className="input-field text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    New Security Key
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={pwData.newPassword}
                    onChange={(e) => setPwData({ ...pwData, newPassword: e.target.value })}
                    className="input-field text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Confirm Security Key
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={pwData.confirmPassword}
                    onChange={(e) => setPwData({ ...pwData, confirmPassword: e.target.value })}
                    className="input-field text-xs"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={changingPassword}
                className="btn-primary py-2.5 px-4 text-xs flex items-center justify-center gap-2 bg-warning-600 hover:bg-warning-500 shadow-warning-600/20 hover:shadow-warning-500/25"
              >
                <FiLock />
                <span>Update Access Key</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      
      {/* Linked Accounts Component inserted below profile forms */}
      {user?.role !== 'admin' && <LinkedAccounts />}
    </div>
  )
}

export default Profile
