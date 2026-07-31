import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  MdCloudUpload, MdSearch, MdDelete, MdDownload,
  MdSecurity, MdClose, MdRefresh, MdInfo,
  MdInsertDriveFile, MdImage, MdPictureAsPdf, MdCode
} from 'react-icons/md';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const fileIcon = (type) => {
  if (type === 'Image') return <MdImage className="text-emerald-400" />;
  if (type === 'PDF') return <MdPictureAsPdf className="text-red-400" />;
  if (type === 'Text/Log' || type === 'Data') return <MdCode className="text-cyan-400" />;
  return <MdInsertDriveFile className="text-slate-400" />;
};

const fmtDate = (d) => { try { return format(parseISO(d), 'MMM d, yyyy HH:mm'); } catch { return '—'; } };

export default function EvidencePage() {
  const { isDark } = useTheme();
  const [evidence, setEvidence] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [caseFilter, setCaseFilter] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedCase, setSelectedCase] = useState('');
  const [detailEv, setDetailEv] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [uploadPanelOpen, setUploadPanelOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);

  const cardBg = isDark ? 'bg-white/4 border-white/8' : 'bg-white border-slate-200';
  const textPrimary = isDark ? 'text-white' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const modalBg = isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200';
  const inputCls = isDark ? 'input-dark' : 'input-light';

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (typeFilter) params.file_type = typeFilter;
      if (caseFilter) params.case_id = caseFilter;
      const res = await api.get('/evidence/', { params });
      setEvidence(res.data);
    } catch { toast.error('Failed to fetch evidence'); }
    finally { setLoading(false); }
  }, [search, typeFilter, caseFilter]);

  const fetchCases = useCallback(async () => {
    try {
      const res = await api.get('/cases/');
      setCases(res.data);
    } catch {}
  }, []);

  useEffect(() => { fetchEvidence(); fetchCases(); }, [fetchEvidence, fetchCases]);

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) { setPendingFile(accepted[0]); setUploadPanelOpen(true); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 52428800,
  });

  const handleUpload = async () => {
    if (!pendingFile) return;
    setUploading(true);
    setUploadProgress(0);
    const fd = new FormData();
    fd.append('file', pendingFile);
    if (selectedCase) fd.append('case_id', selectedCase);
    try {
      await api.post('/evidence/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / e.total)),
      });
      toast.success('Evidence uploaded successfully');
      setUploadPanelOpen(false);
      setPendingFile(null);
      setSelectedCase('');
      setUploadProgress(0);
      fetchEvidence();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/evidence/${id}`);
      toast.success('Evidence deleted');
      setDeleteId(null);
      fetchEvidence();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleDownload = async (ev) => {
    try {
      const res = await api.get(`/evidence/download/${ev._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = ev.original_name;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  const FILE_TYPES = ['Image', 'PDF', 'Document', 'Spreadsheet', 'Text/Log', 'Archive', 'Data', 'Email'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${textPrimary}`}>Evidence Management</h1>
          <p className={`text-sm mt-0.5 ${textSecondary}`}>{evidence.length} evidence file{evidence.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-cyan-500/70 bg-cyan-500/5'
            : isDark
              ? 'border-white/10 hover:border-cyan-500/40 hover:bg-white/2'
              : 'border-slate-300 hover:border-cyan-500/50 hover:bg-cyan-50/30'
        }`}
      >
        <input {...getInputProps()} />
        <MdCloudUpload className={`text-4xl mx-auto mb-3 ${isDragActive ? 'text-cyan-400' : textSecondary}`} />
        <p className={`font-medium text-sm ${textPrimary}`}>
          {isDragActive ? 'Drop file here...' : 'Drag & drop evidence file, or click to select'}
        </p>
        <p className={`text-xs mt-1 ${textSecondary}`}>
          Supports: PDF, Images, Documents, Logs, ZIP, JSON, XML, EML — up to 50MB
        </p>
      </div>

      {/* Upload Panel */}
      <AnimatePresence>
        {uploadPanelOpen && pendingFile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`border rounded-xl overflow-hidden ${cardBg}`}
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-semibold text-sm ${textPrimary}`}>Upload Evidence</h3>
                <button onClick={() => { setUploadPanelOpen(false); setPendingFile(null); }} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <MdClose />
                </button>
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-lg mb-4 ${isDark ? 'bg-white/4' : 'bg-slate-50'}`}>
                <MdInsertDriveFile className="text-cyan-400 text-xl flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${textPrimary}`}>{pendingFile.name}</p>
                  <p className={`text-xs ${textSecondary}`}>{(pendingFile.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <div className="mb-4">
                <label className={`block text-xs font-medium mb-1.5 ${textSecondary}`}>Attach to Case (optional)</label>
                <select className={inputCls} value={selectedCase} onChange={e => setSelectedCase(e.target.value)}>
                  <option value="">— No case —</option>
                  {cases.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              {uploading && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={textSecondary}>Uploading...</span>
                    <span className="text-cyan-400">{uploadProgress}%</span>
                  </div>
                  <div className={`h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
                    <div className="h-full bg-cyan-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => { setUploadPanelOpen(false); setPendingFile(null); }}
                  className={`flex-1 py-2.5 rounded-lg text-sm border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  Cancel
                </button>
                <button onClick={handleUpload} disabled={uploading}
                  className="flex-1 py-2.5 bg-cyan-500 text-slate-950 font-bold rounded-lg hover:bg-cyan-400 transition-colors text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {uploading ? <><span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />Uploading...</> : <><MdCloudUpload />Upload Evidence</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className={`flex flex-wrap items-center gap-3 p-4 rounded-xl border ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <div className="relative flex-1 min-w-48">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className={`${inputCls} pl-9`} placeholder="Search evidence..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className={`${inputCls} w-36`} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {FILE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className={`${inputCls} w-44`} value={caseFilter} onChange={e => setCaseFilter(e.target.value)}>
          <option value="">All Cases</option>
          {cases.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
        </select>
        <button onClick={fetchEvidence} className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
          <MdRefresh />
        </button>
      </div>

      {/* Evidence Table */}
      <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/60 border-white/8' : 'bg-white border-slate-200'}`}>
        <div className={`px-5 py-3 border-b grid grid-cols-12 text-xs font-semibold uppercase tracking-wider ${isDark ? 'border-white/5 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
          <span className="col-span-3">File</span>
          <span className="col-span-1">Type</span>
          <span className="col-span-2">MD5 Hash</span>
          <span className="col-span-3">SHA-256 Hash</span>
          <span className="col-span-1">Size</span>
          <span className="col-span-1">Uploaded</span>
          <span className="col-span-1 text-right">Actions</span>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-7 h-7 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : evidence.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3">
            <MdSecurity className={`text-4xl ${textSecondary}`} />
            <p className={`text-sm ${textSecondary}`}>No evidence files found. Upload your first file above.</p>
          </div>
        ) : (
          evidence.map((ev, i) => (
            <motion.div
              key={ev._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
              className={`px-5 py-3 grid grid-cols-12 items-center border-b transition-colors ${isDark ? 'border-white/4 hover:bg-white/3' : 'border-slate-50 hover:bg-slate-50'}`}
            >
              <div className="col-span-3 flex items-center gap-2 min-w-0 pr-2">
                <span className="text-lg flex-shrink-0">{fileIcon(ev.file_type)}</span>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${textPrimary}`}>{ev.original_name}</p>
                  <p className={`text-xs ${textSecondary}`}>by {ev.uploaded_by}</p>
                </div>
              </div>
              <div className="col-span-1">
                <span className={`badge text-xs ${isDark ? 'bg-white/8 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{ev.file_type}</span>
              </div>
              <div className={`col-span-2 font-mono text-xs truncate pr-2 ${textSecondary}`} title={ev.md5_hash}>
                {ev.md5_hash?.slice(0, 12)}...
              </div>
              <div className={`col-span-3 font-mono text-xs truncate pr-2 ${textSecondary}`} title={ev.sha256_hash}>
                {ev.sha256_hash?.slice(0, 20)}...
              </div>
              <div className={`col-span-1 text-xs ${textSecondary}`}>{ev.metadata?.size_human || '—'}</div>
              <div className={`col-span-1 text-xs ${textSecondary}`}>{fmtDate(ev.uploaded_at).slice(0, 10)}</div>
              <div className="col-span-1 flex items-center justify-end gap-1">
                <button onClick={() => setDetailEv(ev)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/10' : 'text-slate-500 hover:text-cyan-600 hover:bg-cyan-50'}`} title="Details">
                  <MdInfo className="text-base" />
                </button>
                <button onClick={() => handleDownload(ev)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10' : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50'}`} title="Download">
                  <MdDownload className="text-base" />
                </button>
                <button onClick={() => setDeleteId(ev._id)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-red-400 hover:bg-red-400/10' : 'text-slate-500 hover:text-red-500 hover:bg-red-50'}`} title="Delete">
                  <MdDelete className="text-base" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {detailEv && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setDetailEv(null); }}
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className={`w-full max-w-lg rounded-2xl border shadow-2xl ${modalBg}`}
            >
              <div className={`flex items-center justify-between px-6 py-4 border-b ${isDark ? 'border-white/8' : 'border-slate-100'}`}>
                <h2 className={`font-semibold ${textPrimary}`}>Evidence Details</h2>
                <button onClick={() => setDetailEv(null)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <MdClose />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{fileIcon(detailEv.file_type)}</span>
                  <div>
                    <p className={`font-semibold ${textPrimary}`}>{detailEv.original_name}</p>
                    <p className={`text-xs ${textSecondary}`}>{detailEv.file_type} · Uploaded by {detailEv.uploaded_by}</p>
                  </div>
                </div>

                <div className={`rounded-lg p-4 space-y-3 ${isDark ? 'bg-white/4' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>File Metadata</p>
                  {[
                    ['File Name', detailEv.original_name],
                    ['File Size', detailEv.metadata?.size_human || '—'],
                    ['Extension', detailEv.extension || '—'],
                    ['Uploaded At', fmtDate(detailEv.uploaded_at)],
                    ['Modified Time', detailEv.metadata?.modified_time ? fmtDate(detailEv.metadata.modified_time) : '—'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs">
                      <span className={textSecondary}>{k}</span>
                      <span className={`font-medium ${textPrimary} truncate ml-4 max-w-xs`}>{v}</span>
                    </div>
                  ))}
                </div>

                <div className={`rounded-lg p-4 space-y-3 ${isDark ? 'bg-white/4' : 'bg-slate-50'}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>Cryptographic Hashes</p>
                  <div>
                    <p className={`text-xs ${textSecondary} mb-1`}>MD5</p>
                    <p className={`font-mono text-xs break-all ${textPrimary}`}>{detailEv.md5_hash}</p>
                  </div>
                  <div>
                    <p className={`text-xs ${textSecondary} mb-1`}>SHA-256</p>
                    <p className={`font-mono text-xs break-all ${textPrimary}`}>{detailEv.sha256_hash}</p>
                  </div>
                </div>

                <button onClick={() => handleDownload(detailEv)} className="w-full py-2.5 bg-cyan-500 text-slate-950 font-bold rounded-lg hover:bg-cyan-400 transition-colors text-sm flex items-center justify-center gap-2">
                  <MdDownload /> Download Evidence
                </button>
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
              <h3 className={`font-semibold mb-2 ${textPrimary}`}>Delete Evidence?</h3>
              <p className={`text-sm mb-5 ${textSecondary}`}>This will soft-delete the evidence record. The physical file will remain on the server.</p>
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
