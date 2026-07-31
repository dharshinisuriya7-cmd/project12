import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  MdDashboard, MdFolder, MdSecurity, MdAssessment,
  MdList, MdLogout, MdMenu, MdClose, MdSunny,
  MdNightlight, MdPerson, MdShield
} from 'react-icons/md';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: MdDashboard },
  { path: '/cases', label: 'Cases', icon: MdFolder },
  { path: '/evidence', label: 'Evidence', icon: MdSecurity },
  { path: '/reports', label: 'Reports', icon: MdAssessment },
  { path: '/logs', label: 'Activity Logs', icon: MdList },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const bg = isDark ? 'bg-slate-950' : 'bg-slate-100';
  const sidebar = isDark
    ? 'bg-slate-900 border-white/10'
    : 'bg-white border-slate-200';
  const headerBg = isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen ${bg} flex`}>
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`fixed left-0 top-0 h-screen w-64 border-r ${sidebar} z-40 flex flex-col`}
          >
            {/* Logo */}
            <div className="p-5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <MdShield className="text-cyan-400 text-xl" />
                </div>
                <div>
                  <p className={`font-bold text-sm ${textPrimary}`}>ForensicAI</p>
                  <p className={`text-xs ${textSecondary}`}>New Horizon College</p>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              <p className={`text-xs font-semibold uppercase tracking-widest mb-3 px-3 ${textSecondary}`}>
                Navigation
              </p>
              {navItems.map(({ path, label, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`
                  }
                >
                  <Icon className="text-lg flex-shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* User */}
            <div className={`p-4 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <MdPerson className="text-cyan-400 text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${textPrimary}`}>{user?.username}</p>
                  <p className={`text-xs truncate ${textSecondary}`}>{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isDark
                    ? 'text-red-400 hover:bg-red-500/10'
                    : 'text-red-500 hover:bg-red-50'
                }`}
              >
                <MdLogout className="text-base" />
                Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Header */}
        <header className={`sticky top-0 z-30 backdrop-blur-sm border-b ${headerBg} px-5 py-3 flex items-center gap-3`}>
          <button
            onClick={() => setSidebarOpen(p => !p)}
            className={`p-2 rounded-lg ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-600'} transition-colors`}
          >
            {sidebarOpen ? <MdClose className="text-lg" /> : <MdMenu className="text-lg" />}
          </button>
          <div className="flex-1" />
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}
          >
            {isDark ? <MdSunny className="text-lg" /> : <MdNightlight className="text-lg" />}
          </button>
          <div className={`h-6 w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
          <div className="flex items-center gap-2">
            <span className={`text-sm ${textSecondary}`}>{user?.username}</span>
            <span className={`badge ${isDark
              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
              : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
            }`}>
              {user?.role}
            </span>
          </div>
        </header>

        {/* Content */}
        <main className={`flex-1 p-6 overflow-auto ${isDark ? 'cyber-grid-bg' : ''}`}>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
