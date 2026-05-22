import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiHome,
  FiSend,
  FiUsers,
  FiList,
  FiUser,
  FiShield,
  FiLogOut,
  FiPlusCircle,
} from 'react-icons/fi'
import { logout } from '../store/slices/authSlice'
import authService from '../services/authService'
import toast from 'react-hot-toast'

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch (e) {
      // Ignore API errors on logout to ensure client gets logged out
    } finally {
      dispatch(logout())
      toast.success('Successfully logged out')
      navigate('/login')
    }
  }

  const customerLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FiHome className="text-xl" /> },
    { to: '/transfer', label: 'Transfer Money', icon: <FiSend className="text-xl" /> },
    { to: '/deposit', label: 'Deposit Money', icon: <FiPlusCircle className="text-xl" /> },
    { to: '/beneficiaries', label: 'Beneficiaries', icon: <FiUsers className="text-xl" /> },
    { to: '/transactions', label: 'Transaction History', icon: <FiList className="text-xl" /> },
    { to: '/profile', label: 'Profile Settings', icon: <FiUser className="text-xl" /> },
  ]

  const adminLinks = [
    { to: '/admin', label: 'Admin Panel', icon: <FiShield className="text-xl" /> },
    { to: '/profile', label: 'Profile Settings', icon: <FiUser className="text-xl" /> },
  ]

  const links = user?.role === 'admin' ? adminLinks : customerLinks

  return (
    <aside
      className={`fixed top-0 left-0 z-40 w-64 h-screen transition-transform bg-navy-950 border-r border-white/5 pt-20 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="h-full px-4 pb-4 overflow-y-auto flex flex-col justify-between">
        <ul className="space-y-2 font-medium">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                onClick={toggleSidebar}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link-active' : 'sidebar-link'
                }
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-danger-400 hover:text-white hover:bg-danger-500/10 transition-all duration-300 active:scale-[0.98]"
          >
            <FiLogOut className="text-xl" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
