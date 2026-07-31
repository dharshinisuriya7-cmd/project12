import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdAdd, MdSearch, MdEdit, MdDelete, MdFolder,
  MdClose, MdFilterList, MdRefresh
} from 'react-icons/md';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const STATUS_OPTIONS = ['open', 'in_progress', 'closed', 'archived'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'critical'];

const statusColor = (s) => {
  if (s === 'open') return 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20';
  if (s === 'in_progress') return 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20';
  if (s === 'closed') return 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20';
  return 'bg-slate-400/10 text-slate-400 border border-slate-400/20';
};

const priorityColor = (p) => {
  if (p === 'critical') return 'bg-red-400/10 text-red-400 border border-red-400/20';
  if (p === 'high') return 'bg-orange-400/10 text-orange-400 border border-orange-400/20';
  if (p === 'medium') return 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20';
  return 'bg-slate-400/10 text-slate-400 border border-slate-400/20';
};

const EMPTY_FORM = { title: '', description: '', status: 'open', priority: 'medium', assigned_to: '' };

export default function CasesPage() {
  const { isDark } = useTheme();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editCase, setEditCase] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const cardBg = isDark ? 'bg-white/4 border-white/8' : 'bg-white border-slate-200';
  const textPrimary = isDark ? 'text-white' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const modalBg = isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200';
  const inputCls = isDark ? 'input-dark' : 'input-light';
  const headerBg = isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200';

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const res = await api.get('/cases/', { params });
      setCases(res.data);
    } catch {
      toast.error('Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => { fetchCases(); }, [fetchCases]);

  const openCreate = () => { setEditCase(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (c) => {
    setEditCase(c);
    setForm({ title: c.title, description: c.description, status: c.status, priority: c.priority, assigned_to: c.assigned_to || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSubmitting(true);
    try {
      if (editCase) {
        await api.put(`/cases/${editCase._id}`, form);
        toast.success('Case updated');
      } else {
        await api.post('/cases/', form);
        toast.success('Case created');
      }
      setModalOpen(false);
      fetchCases();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/cases/${id}`);
      toast.success('Case deleted');
      setDeleteId(null);
      fetchCases();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  const fmtDate = (d) => { try { return format(parseISO(d), 'MMM d, yyyy'); } catch { return '—'; } };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${textPrimary}`}>Case Management</h1>
          <p className={`text-sm mt-0.5 ${textSecondary}`}>{cases.length} case{cases.length !== 1 ? 's' : ''} found</p>
        </div>
        <button onClick={openCreate} className="cyber-btn-primary">
          <MdAdd className="text-lg" /> New Case
        </button>
      </div>

      {/* Filters */}
      <div className={`flex flex-wrap items-center gap-3 p-4 rounded-xl border ${headerBg}`}>
        <div className="relative flex-1 min-w-48">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search cases..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className={`${inputCls} w-36`} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select className={`${inputCls} w-36`} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
          <option value="">All Priority</option>
          {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <button onClick={fetchCases} className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
          <MdRefresh className="text-lg" />
        </button>
      </div>

      {/* Cases Table */}
      <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <div className={`px-5 py-3 border-b grid grid-cols-12 text-xs font-semibold uppercase tracking-wider ${isDark ? 'border-white/5 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
          <span className="col-span-4">Title</span>
          <span className="col-span-2">Status</span>
          <span className="col-span-2">Priority</span>
          <span className="col-span-2">Assigned To</span>
          <span className="col-span-1">Created</span>
          <span className="col-span-1 text-right">Actions</span>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-7 h-7 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : cases.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3">
            <MdFolder className={`text-4xl ${textSecondary}`} />
            <p className={`text-sm ${textSecondary}`}>No cases found. Create your first investigation case.</p>
            <button onClick={openCreate} className="cyber-btn-primary mt-1">
              <MdAdd /> New Case
            </button>
          </div>
        ) : (
          cases.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className={`px-5 py-3.5 grid grid-cols-12 items-center border-b transition-colors cursor-default ${isDark ? 'border-white/4 hover:bg-white/3' : 'border-slate-50 hover:bg-slate-50'}`}
            >
              <div className="col-span-4 min-w-0 pr-4">
                <p className={`text-sm font-medium truncate ${textPrimary}`}>{c.title}</p>
                <p className={`text-xs truncate mt-0.5 ${textSecondary}`}>{c.description?.slice(0, 50) || 'No description'}{c.description?.length > 50 ? '...' : ''}</p>
              </div>
              <div className="col-span-2">
                <span className={`badge text-xs ${statusColor(c.status)}`}>{c.status?.replace('_', ' ')}</span>
              </div>
              <div className="col-span-2">
                <span className={`badge text-xs ${priorityColor(c.priority)}`}>{c.priority}</span>
              </div>
              <div className={`col-span-2 text-xs truncate ${textSecondary}`}>{c.assigned_to || '—'}</div>
              <div className={`col-span-1 text-xs ${textSecondary}`}>{fmtDate(c.created_at)}</div>
              <div className="col-span-1 flex items-center justify-end gap-1">
                <button onClick={() => openEdit(c)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/10' : 'text-slate-500 hover:text-cyan-600 hover:bg-cyan-50'}`}>
                  <MdEdit className="text-base" />
                </button>
                <button onClick={() => setDeleteId(c._id)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-red-400 hover:bg-red-400/10' : 'text-slate-500 hover:text-red-500 hover:bg-red-50'}`}>
                  <MdDelete className="text-base" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-lg rounded-2xl border shadow-2xl ${modalBg}`}
            >
              <div className={`flex items-center justify-between px-6 py-4 border-b ${isDark ? 'border-white/8' : 'border-slate-100'}`}>
                <h2 className={`font-semibold ${textPrimary}`}>{editCase ? 'Edit Case' : 'Create New Case'}</h2>
                <button onClick={() => setModalOpen(false)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <MdClose />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Case Title *</label>
                  <input className={inputCls} placeholder="e.g. Ransomware Attack Investigation" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Description</label>
                  <textarea className={`${inputCls} resize-none`} rows={3} placeholder="Describe the investigation..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Status</label>
                    <select className={inputCls} value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Priority</label>
                    <select className={inputCls} value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                      {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Assigned To</label>
                  <input className={inputCls} placeholder="Username of assignee" value={form.assigned_to} onChange={e => setForm(p => ({ ...p, assigned_to: e.target.value }))} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className={`flex-1 py-2.5 rounded-lg text-sm border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-cyan-500 text-slate-950 font-bold rounded-lg hover:bg-cyan-400 transition-colors text-sm disabled:opacity-50">
                    {submitting ? 'Saving...' : (editCase ? 'Update Case' : 'Create Case')}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className={`w-full max-w-sm rounded-2xl border shadow-2xl p-6 ${modalBg}`}
            >
              <h3 className={`font-semibold mb-2 ${textPrimary}`}>Delete Case?</h3>
              <p className={`text-sm mb-5 ${textSecondary}`}>This action cannot be undone. The case and its references will be removed.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className={`flex-1 py-2.5 rounded-lg text-sm border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-lg hover:bg-red-400 transition-colors text-sm">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
