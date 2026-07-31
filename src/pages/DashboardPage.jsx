import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  MdFolder, MdSecurity, MdAssessment, MdList,
  MdWarning, MdCheckCircle, MdAccessTime, MdTrendingUp
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { format, parseISO } from 'date-fns';

const PIE_COLORS = ['#00d4ff', '#00ff9f', '#a855f7', '#ff9100', '#ff3860', '#facc15'];

const statusColor = (s) => {
  if (s === 'open') return 'text-cyan-400 bg-cyan-400/10';
  if (s === 'in_progress') return 'text-yellow-400 bg-yellow-400/10';
  if (s === 'closed') return 'text-emerald-400 bg-emerald-400/10';
  return 'text-slate-400 bg-slate-400/10';
};

const priorityColor = (p) => {
  if (p === 'critical') return 'text-red-400';
  if (p === 'high') return 'text-orange-400';
  if (p === 'medium') return 'text-yellow-400';
  return 'text-slate-400';
};

const actionColor = (action) => {
  if (action?.includes('DELETE')) return 'text-red-400 bg-red-400/10';
  if (action?.includes('UPLOAD') || action?.includes('CREATE')) return 'text-emerald-400 bg-emerald-400/10';
  if (action?.includes('LOGIN')) return 'text-cyan-400 bg-cyan-400/10';
  if (action?.includes('GENERATE')) return 'text-purple-400 bg-purple-400/10';
  return 'text-slate-400 bg-slate-400/10';
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, recentRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/recent'),
      ]);
      setStats(statsRes.data);
      setRecent(recentRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const cardBg = isDark ? 'bg-white/4 border-white/8 hover:border-white/15' : 'bg-white border-slate-200 hover:border-slate-300';
  const textPrimary = isDark ? 'text-white' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const tableBg = isDark ? 'bg-white/3 border-white/8' : 'bg-white border-slate-200';
  const tableRow = isDark ? 'hover:bg-white/3 border-white/5' : 'hover:bg-slate-50 border-slate-100';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className={`text-sm ${textSecondary}`}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Cases', value: stats?.total_cases ?? 0, icon: MdFolder, color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20' },
    { label: 'Evidence Files', value: stats?.total_evidence ?? 0, icon: MdSecurity, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
    { label: 'Reports', value: stats?.total_reports ?? 0, icon: MdAssessment, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20' },
    { label: 'Activity Logs', value: stats?.total_logs ?? 0, icon: MdList, color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20' },
  ];

  const summaryCards = [
    { label: 'Open Cases', value: stats?.open_cases ?? 0, icon: MdAccessTime, color: 'text-cyan-400' },
    { label: 'In Progress', value: stats?.in_progress_cases ?? 0, icon: MdTrendingUp, color: 'text-yellow-400' },
    { label: 'Closed Cases', value: stats?.closed_cases ?? 0, icon: MdCheckCircle, color: 'text-emerald-400' },
    { label: 'Critical Cases', value: stats?.critical_cases ?? 0, icon: MdWarning, color: 'text-red-400' },
  ];

  const pieData = Object.entries(stats?.evidence_by_type || {}).map(([name, value]) => ({ name, value }));
  const trendData = (stats?.activity_trend || []).map(d => ({
    date: d.date,
    count: d.count,
    label: (() => { try { return format(parseISO(d.date), 'MMM d'); } catch { return d.date; } })()
  }));

  const chartGridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
  const chartTextColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className={`text-2xl font-bold ${textPrimary}`}>
          Welcome back, <span className="text-cyan-400">{user?.username}</span>
        </h1>
        <p className={`text-sm mt-1 ${textSecondary}`}>
          Here's your investigation overview for today.
        </p>
      </div>

      {/* Main stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`${cardBg} border rounded-xl p-5 transition-all`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-medium ${textSecondary} mb-1`}>{c.label}</p>
                <p className={`text-3xl font-bold ${textPrimary}`}>{c.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${c.bg}`}>
                <c.icon className={`text-xl ${c.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary quick-stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            className={`${cardBg} border rounded-xl px-4 py-3 flex items-center gap-3 transition-all`}
          >
            <c.icon className={`text-xl ${c.color} flex-shrink-0`} />
            <div>
              <p className={`text-lg font-bold ${textPrimary}`}>{c.value}</p>
              <p className={`text-xs ${textSecondary}`}>{c.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Activity Trend */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`lg:col-span-2 ${cardBg} border rounded-xl p-5 transition-all`}
        >
          <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Activity Trend (Last 30 Days)</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: chartTextColor }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: chartTextColor }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: isDark ? '#0f172a' : '#fff',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`,
                    borderRadius: '8px', fontSize: '12px',
                    color: isDark ? '#e2e8f0' : '#1e293b'
                  }}
                />
                <Area type="monotone" dataKey="count" stroke="#00d4ff" fill="url(#trendGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center">
              <p className={`text-sm ${textSecondary}`}>No activity data yet. Start by creating a case.</p>
            </div>
          )}
        </motion.div>

        {/* Evidence by type */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className={`${cardBg} border rounded-xl p-5 transition-all`}
        >
          <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Evidence by Type</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: isDark ? '#0f172a' : '#fff',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}`,
                    borderRadius: '8px', fontSize: '12px',
                    color: isDark ? '#e2e8f0' : '#1e293b'
                  }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', color: chartTextColor }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center">
              <p className={`text-sm ${textSecondary}`}>No evidence uploaded yet.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent data row */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent Cases */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={`${tableBg} border rounded-xl overflow-hidden`}
        >
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className={`text-sm font-semibold ${textPrimary}`}>Recent Cases</h3>
          </div>
          {recent?.recent_cases?.length > 0 ? (
            <div className="divide-y divide-white/5">
              {recent.recent_cases.map((c) => (
                <div key={c._id} className={`px-5 py-3 flex items-center gap-3 ${tableRow} transition-colors`}>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${textPrimary}`}>{c.title}</p>
                    <p className={`text-xs ${textSecondary} truncate`}>{c.assigned_to}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge ${statusColor(c.status)}`}>{c.status?.replace('_', ' ')}</span>
                    <span className={`text-xs font-semibold ${priorityColor(c.priority)}`}>{c.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-center">
              <p className={`text-sm ${textSecondary}`}>No cases yet. Create your first case.</p>
            </div>
          )}
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className={`${tableBg} border rounded-xl overflow-hidden`}
        >
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className={`text-sm font-semibold ${textPrimary}`}>Recent Activity</h3>
          </div>
          {recent?.recent_logs?.length > 0 ? (
            <div className="divide-y divide-white/5">
              {recent.recent_logs.slice(0, 6).map((log) => (
                <div key={log._id} className={`px-5 py-3 flex items-center gap-3 ${tableRow} transition-colors`}>
                  <span className={`badge text-xs flex-shrink-0 ${actionColor(log.action)}`}>
                    {log.action?.replace(/_/g, ' ')}
                  </span>
                  <p className={`text-xs ${textSecondary} flex-1 truncate`}>{log.details}</p>
                  <p className={`text-xs ${textSecondary} flex-shrink-0`}>
                    {log.timestamp ? (() => { try { return format(parseISO(log.timestamp), 'MMM d HH:mm'); } catch { return ''; } })() : ''}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-center">
              <p className={`text-sm ${textSecondary}`}>No activity logged yet.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
