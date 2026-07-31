import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdAssessment, MdDownload, MdDelete, MdAdd,
  MdClose, MdRefresh, MdCheckCircle
} from 'react-icons/md';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const fmtDate = (d) => { try { return format(parseISO(d), 'MMM d, yyyy HH:mm'); } catch { return '—'; } };

export default function ReportsPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [genModalOpen, setGenModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [caseFilter, setCaseFilter] = useState('');

  const cardBg = isDark ? 'bg-white/4 border-white/8' : 'bg-white border-slate-200';
  const textPrimary = isDark ? 'text-white' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const modalBg = isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200';
  const inputCls = isDark ? 'input-dark' : 'input-light';

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (caseFilter) params.case_id = caseFilter;
      const res = await api.get('/reports/', { params });
      setReports(res.data);
    } catch { toast.error('Failed to fetch reports'); }
    finally { setLoading(false); }
  }, [caseFilter]);

  const fetchCases = useCallback(async () => {
    try {
      const res = await api.get('/cases/');
      setCases(res.data);
    } catch {}
  }, []);

  useEffect(() => { fetchReports(); fetchCases(); }, [fetchReports, fetchCases]);

  const handleGenerate = async () => {
    if (!selectedCaseId) { toast.error('Please select a case'); return; }
    setGenerating(true);
    try {
      await api.post(`/reports/generate/${selectedCaseId}`);
      toast.success('Report generated successfully');
      setGenModalOpen(false);
      setSelectedCaseId('');
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (report) => {
    try {
      const res = await api.get(`/reports/download/${report._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title || 'forensic-report'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/reports/${id}`);
      toast.success('Report deleted');
      setDeleteId(null);
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${textPrimary}`}>Investigation Reports</h1>
          <p className={`text-sm mt-0.5 ${textSecondary}`}>{reports.length} report{reports.length !== 1 ? 's' : ''} generated</p>
        </div>
        <button onClick={() => setGenModalOpen(true)} className="cyber-btn-primary">
          <MdAdd className="text-lg" /> Generate Report
        </button>
      </div>

      {/* Filter */}
      <div className={`flex flex-wrap items-center gap-3 p-4 rounded-xl border ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <select className={`${inputCls} w-56`} value={caseFilter} onChange={e => setCaseFilter(e.target.value)}>
          <option value="">All Cases</option>
          {cases.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
        </select>
        <button onClick={fetchReports} className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
          <MdRefresh />
        </button>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-7 h-7 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reports.length === 0 ? (
        <div className={`${cardBg} border rounded-xl py-16 flex flex-col items-center gap-3`}>
          <MdAssessment className={`text-4xl ${textSecondary}`} />
          <p className={`text-sm ${textSecondary}`}>No reports generated yet.</p>
          <button onClick={() => setGenModalOpen(true)} className="cyber-btn-primary mt-1">
            <MdAdd /> Generate First Report
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`${cardBg} border rounded-xl p-5 flex items-center gap-4 transition-all`}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 flex items-center justify-center flex-shrink-0">
                <MdAssessment className="text-purple-400 text-xl" />
              </div>

              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${textPrimary} truncate`}>{r.title}</p>
                <p className={`text-xs ${textSecondary} mt-0.5`}>{r.summary?.slice(0, 80)}{r.summary?.length > 80 ? '...' : ''}</p>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className={`text-xs ${textSecondary}`}>By: <span className="text-cyan-400">{r.generated_by}</span></span>
                  <span className={`text-xs ${textSecondary}`}>{fmtDate(r.generated_at)}</span>
                  {r.findings && (
                    <span className={`badge text-xs ${isDark ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                      <MdCheckCircle className="mr-1" />{r.findings.length} findings
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleDownload(r)}
                  className={`p-2 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10' : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50'}`}
                  title="Download PDF"
                >
                  <MdDownload className="text-base" />
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => setDeleteId(r._id)}
                    className={`p-2 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-red-400 hover:bg-red-400/10' : 'text-slate-500 hover:text-red-500 hover:bg-red-50'}`}
                    title="Delete"
                  >
                    <MdDelete className="text-base" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Generate Modal */}
      <AnimatePresence>
        {genModalOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setGenModalOpen(false); }}
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className={`w-full max-w-md rounded-2xl border shadow-2xl ${modalBg}`}
            >
              <div className={`flex items-center justify-between px-6 py-4 border-b ${isDark ? 'border-white/8' : 'border-slate-100'}`}>
                <h2 className={`font-semibold ${textPrimary}`}>Generate Forensic Report</h2>
                <button onClick={() => setGenModalOpen(false)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <MdClose />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className={`text-sm ${textSecondary}`}>
                  Select a case to generate a professional forensic PDF report including all evidence inventory, hash verification, and investigation summary.
                </p>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Select Case *</label>
                  <select className={inputCls} value={selectedCaseId} onChange={e => setSelectedCaseId(e.target.value)}>
                    <option value="">— Choose a case —</option>
                    {cases.map(c => (
                      <option key={c._id} value={c._id}>{c.title} ({c.status})</option>
                    ))}
                  </select>
                </div>
                {cases.length === 0 && (
                  <p className={`text-xs ${textSecondary} bg-yellow-400/10 border border-yellow-400/20 rounded-lg px-3 py-2 text-yellow-400`}>
                    No cases available. Create a case first.
                  </p>
                )}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setGenModalOpen(false)}
                    className={`flex-1 py-2.5 rounded-lg text-sm border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    Cancel
                  </button>
                  <button onClick={handleGenerate} disabled={generating || !selectedCaseId}
                    className="flex-1 py-2.5 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-400 transition-colors text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                    {generating ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Generating...</> : <><MdAssessment />Generate PDF</>}
                  </button>
                </div>
              </div>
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
              <h3 className={`font-semibold mb-2 ${textPrimary}`}>Delete Report?</h3>
              <p className={`text-sm mb-5 ${textSecondary}`}>This will permanently delete the report record and PDF file.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className={`flex-1 py-2.5 rounded-lg text-sm border ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600'}`}>
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-lg hover:bg-red-400 text-sm">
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
