import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdShield, MdSecurity, MdFingerprint, MdSearch,
  MdAssessment, MdFolder, MdLock, MdArrowForward,
  MdCheck, MdEmail, MdPhone, MdLocationOn
} from 'react-icons/md';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' }
  })
};

const features = [
  { icon: MdFingerprint, title: 'File Hash Generation', desc: 'Generate MD5 and SHA-256 cryptographic hashes for chain-of-custody integrity verification.', color: 'cyan' },
  { icon: MdSearch, title: 'Metadata Analysis', desc: 'Extract detailed file metadata including timestamps, size, and extension information.', color: 'green' },
  { icon: MdFolder, title: 'Case Management', desc: 'Create and manage investigation cases with status tracking and priority levels.', color: 'purple' },
  { icon: MdSecurity, title: 'Evidence Management', desc: 'Securely upload, store, search, and download digital evidence files.', color: 'orange' },
  { icon: MdAssessment, title: 'Report Generation', desc: 'Generate professional forensic PDF reports with evidence inventory and hash tables.', color: 'red' },
  { icon: MdLock, title: 'Secure Authentication', desc: 'JWT-based auth with bcrypt hashing and role-based access control.', color: 'cyan' },
];

const steps = [
  { num: '01', title: 'Create Case', desc: 'Open a new investigation case with title, description, and priority level.' },
  { num: '02', title: 'Upload Evidence', desc: 'Upload digital evidence files — PDFs, images, logs, documents.' },
  { num: '03', title: 'Analyze Files', desc: 'Auto-extract metadata, generate MD5 and SHA-256 hashes instantly.' },
  { num: '04', title: 'Generate Report', desc: 'Produce a professional forensic investigation PDF report.' },
];

const colorMap = {
  cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  green: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  orange: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  red: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export default function LandingPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleContact = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <MdShield className="text-cyan-400 text-base" />
            </div>
            <div>
              <span className="font-bold text-sm text-white">ForensicAI</span>
              <span className="text-slate-500 text-xs ml-2 hidden sm:inline">New Horizon College</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-1.5">
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm bg-cyan-500 text-slate-950 font-semibold px-4 py-1.5 rounded-lg hover:bg-cyan-400 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 cyber-grid-bg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-40 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              AI-Powered Digital Forensics Platform
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp} initial="hidden" animate="visible" custom={1}
            className="text-5xl md:text-6xl font-extrabold leading-tight mb-6"
          >
            Digital Forensics
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              Investigation System
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp} initial="hidden" animate="visible" custom={2}
            className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            A professional cyber forensics platform for managing investigations, analyzing digital evidence,
            generating file hashes, and producing certified forensic reports — all in one secure system.
          </motion.p>

          <motion.div
            variants={fadeUp} initial="hidden" animate="visible" custom={3}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500 text-slate-950 font-bold rounded-xl hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/25 text-sm"
            >
              Start Investigation <MdArrowForward />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 border border-white/15 text-slate-300 rounded-xl hover:border-cyan-500/40 hover:text-cyan-400 transition-all text-sm"
            >
              Sign In to Dashboard
            </Link>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          variants={fadeUp} initial="hidden" animate="visible" custom={5}
          className="max-w-3xl mx-auto mt-16 grid grid-cols-3 gap-4"
        >
          {[
            { label: 'Evidence Types', value: '13+' },
            { label: 'Hash Algorithms', value: 'MD5 & SHA-256' },
            { label: 'Report Format', value: 'PDF / Forensic' },
          ].map((s) => (
            <div key={s.label} className="text-center p-4 bg-white/4 rounded-xl border border-white/8">
              <p className="text-2xl font-bold text-cyan-400">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-cyan-400 text-sm font-semibold uppercase tracking-widest mb-3">Core Features</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white">Everything You Need for Digital Forensics</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.1}
                className="p-5 bg-white/3 border border-white/8 rounded-xl hover:border-white/15 transition-all group"
              >
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-4 ${colorMap[f.color]}`}>
                  <f.icon className="text-xl" />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-cyan-400 text-sm font-semibold uppercase tracking-widest mb-3">Investigation Workflow</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white">How It Works</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.15}
                className="relative"
              >
                <div className="p-5 bg-white/3 border border-white/8 rounded-xl h-full">
                  <span className="text-4xl font-black text-white/10 font-mono">{s.num}</span>
                  <h3 className="font-semibold text-white mt-2 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 -right-3 text-slate-600">
                    <MdArrowForward className="text-xl" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-10"
          >
            <p className="text-cyan-400 text-sm font-semibold uppercase tracking-widest mb-3">Platform</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white">Dashboard Preview</h2>
          </motion.div>

          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
            className="rounded-2xl border border-white/10 overflow-hidden shadow-2xl shadow-cyan-500/5"
          >
            {/* Fake browser bar */}
            <div className="bg-slate-800 px-4 py-3 flex items-center gap-2 border-b border-white/5">
              <div className="w-3 h-3 rounded-full bg-red-400/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
              <div className="w-3 h-3 rounded-full bg-green-400/60" />
              <div className="flex-1 mx-4 bg-slate-700 rounded-md px-3 py-1 text-xs text-slate-400 font-mono">
                forensicai.local/dashboard
              </div>
            </div>
            {/* Preview content */}
            <div className="bg-slate-900 p-6 cyber-grid-bg">
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Total Cases', val: '—', color: 'cyan' },
                  { label: 'Evidence Files', val: '—', color: 'green' },
                  { label: 'Reports', val: '—', color: 'purple' },
                  { label: 'Activity Logs', val: '—', color: 'orange' },
                ].map((c) => (
                  <div key={c.label} className="bg-white/4 border border-white/8 rounded-lg p-3">
                    <p className="text-xs text-slate-500">{c.label}</p>
                    <p className={`text-xl font-bold mt-1 ${c.color === 'cyan' ? 'text-cyan-400' : c.color === 'green' ? 'text-emerald-400' : c.color === 'purple' ? 'text-purple-400' : 'text-orange-400'}`}>{c.val}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 bg-white/4 border border-white/8 rounded-lg p-3 h-28 flex items-center justify-center">
                  <p className="text-slate-500 text-xs">Activity trend chart renders here</p>
                </div>
                <div className="bg-white/4 border border-white/8 rounded-lg p-3 h-28 flex items-center justify-center">
                  <p className="text-slate-500 text-xs">Evidence breakdown</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-cyan-400 text-sm font-semibold uppercase tracking-widest mb-3">Contact</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white">Get In Touch</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <h3 className="text-lg font-semibold text-white mb-4">New Horizon College</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                This system is a final year project developed at New Horizon College of Engineering,
                demonstrating AI-based digital forensic investigation capabilities.
              </p>
              <div className="space-y-3">
                {[
                  { icon: MdEmail, text: 'forensics@newhorizon.edu.in' },
                  { icon: MdPhone, text: '+91 80 4012 3456' },
                  { icon: MdLocationOn, text: 'Outer Ring Road, Bengaluru, Karnataka' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-slate-400 text-sm">
                    <Icon className="text-cyan-400 flex-shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
              <form onSubmit={handleContact} className="space-y-4">
                <input
                  className="input-dark w-full"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                  required
                />
                <input
                  type="email"
                  className="input-dark w-full"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                  required
                />
                <textarea
                  className="input-dark w-full resize-none"
                  rows={4}
                  placeholder="Your message..."
                  value={formData.message}
                  onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
                  required
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-lg hover:bg-cyan-400 transition-colors text-sm"
                >
                  {sent ? (
                    <span className="flex items-center justify-center gap-2">
                      <MdCheck /> Message Sent!
                    </span>
                  ) : 'Send Message'}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 bg-slate-900/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MdShield className="text-cyan-400" />
            <span className="text-sm text-slate-400">
              ForensicAI — New Horizon College © {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <span>AI-Based Digital Forensics Investigation System</span>
            <span>Final Year Project</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
