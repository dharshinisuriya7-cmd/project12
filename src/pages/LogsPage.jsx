import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MdList, MdRefresh, MdSearch } from 'react-icons/md';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const ACTION_TYPES = [
  'LOGIN', 'REGISTER', 'CREATE_CASE', 'UPDATE_CASE', 'DELETE_CASE',
  'UPLOAD_EVIDENCE', 'DELETE_EVIDENCE', 'GENERATE_REPORT'
];

const actionBadge = (action) => {
  if (!action) return 'bg-slate-400/10 text-slate-400';
  if (action.includes('DELETE')) return 'bg-red-400/10 text-red-400';
  if (action.includes('UPLOAD') || action.includes('CREATE')) return 'bg-emerald-400/10 text-emerald-400';
  if (action.includes('LOGIN') || action.includes('REGISTER')) return 'bg-cyan-400/10 text-cyan-400';
  if (action.includes('GENERATE')) return 'bg-purple-400/10 text-purple-400';
  if (action.includes('UPDATE')) return 'bg-yellow-400/10 text-yellow-400';
  return 'bg-slate-400/10 text-slate-400';
};

const fmtDate = (d) => { try { return format(parseISO(d), 'MMM d, yyyy HH:mm:ss'); } catch { return '—'; } };

export default function LogsPage() {
  const { isDark } = useTheme();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(50);

  const textPrimary = isDark ? 'text-white' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const inputCls = isDark ? 'input-dark' : 'input-light';

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit };
      if (actionFilter) params.action = actionFilter;
      const res = await api.get('/logs/', { params });
      let data = res.data;
      if (search) {
        const s = search.toLowerCase();
        data = data.filter(l =>
          l.username?.toLowerCase().includes(s) ||
          l.details?.toLowerCase().includes(s) ||
          l.action?.toLowerCase().includes(s)
        );
      }
      setLogs(data);
    } catch { toast.error('Failed to fetch logs'); }
    finally { setLoading(false); }
  }, [actionFilter, search, limit]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${textPrimary}`}>Activity Logs</h1>
          <p className={`text-sm mt-0.5 ${textSecondary}`}>{logs.length} log entr{logs.length !== 1 ? 'ies' : 'y'}</p>
        </div>
      </div>

      {/* Filters */}
      <div className={`flex flex-wrap items-center gap-3 p-4 rounded-xl border ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <div className="relative flex-1 min-w-48">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className={`${inputCls} pl-9`} placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className={`${inputCls} w-48`} value={actionFilter} onChange={e => setActionFilter(e.target.value)}>
          <option value="">All Actions</option>
          {ACTION_TYPES.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
        <select className={`${inputCls} w-28`} value={limit} onChange={e => setLimit(Number(e.target.value))}>
          <option value={25}>25 rows</option>
          <option value={50}>50 rows</option>
          <option value={100}>100 rows</option>
        </select>
        <button onClick={fetchLogs} className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
          <MdRefresh />
        </button>
      </div>

      {/* Table */}
      <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <div className={`px-5 py-3 border-b grid grid-cols-12 text-xs font-semibold uppercase tracking-wider ${isDark ? 'border-white/5 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
          <span className="col-span-2">Action</span>
          <span className="col-span-2">User</span>
          <span className="col-span-5">Details</span>
          <span className="col-span-2">Resource</span>
          <span className="col-span-1">Timestamp</span>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-7 h-7 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3">
            <MdList className={`text-4xl ${textSecondary}`} />
            <p className={`text-sm ${textSecondary}`}>No activity logs found.</p>
          </div>
        ) : (
          logs.map((log, i) => (
            <motion.div
              key={log._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.01 }}
              className={`px-5 py-3 grid grid-cols-12 items-start border-b transition-colors ${isDark ? 'border-white/4 hover:bg-white/3' : 'border-slate-50 hover:bg-slate-50'}`}
            >
              <div className="col-span-2">
                <span className={`badge text-xs ${actionBadge(log.action)}`}>
                  {log.action?.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="col-span-2">
                <p className={`text-xs font-medium ${textPrimary}`}>{log.username || '—'}</p>
                <p className={`text-xs ${textSecondary}`}>{log.ip_address || ''}</p>
              </div>
              <div className={`col-span-5 text-xs ${textSecondary} pr-3`}>
                {log.details || '—'}
              </div>
              <div className={`col-span-2 text-xs ${textSecondary}`}>
                <span className={`badge text-xs ${isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                  {log.resource_type || '—'}
                </span>
              </div>
              <div className={`col-span-1 text-xs ${textSecondary} font-mono`}>
                {fmtDate(log.timestamp).slice(0, 16)}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
