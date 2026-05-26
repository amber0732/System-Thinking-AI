import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldAlert, FileSearch, Loader2, AlertTriangle,
  CheckCircle2, AlertCircle, ChevronRight, Sparkles,
  Scale, Quote, Clock, Zap, Lock, BarChart3,
  ArrowDown, Star, Building2, Gavel, RefreshCw,
  TrendingUp, FileText, Brain
} from 'lucide-react';

// ─── Risk Configuration ───────────────────────────────────────────────────────
const RISK = {
  High: {
    badge:    'bg-red-500/10 text-red-400 border border-red-500/30 ring-1 ring-red-500/10',
    card:     'border-red-500/25',
    glow:     '0 0 50px -12px rgba(239,68,68,0.20), 0 1px 0 0 rgba(239,68,68,0.15) inset',
    bar:      'from-red-600 via-rose-500 to-red-400',
    icon:     <AlertCircle className="w-5 h-5 text-red-400" />,
    quote:    'border-red-500/20 bg-red-500/[0.04]',
    leftBar:  'bg-red-500',
    dot:      'bg-red-400 shadow-[0_0_6px_rgba(239,68,68,0.7)]',
    label:    'HIGH RISK',
    dotColor: '#f87171',
  },
  Medium: {
    badge:    'bg-amber-500/10 text-amber-400 border border-amber-500/30 ring-1 ring-amber-500/10',
    card:     'border-amber-500/25',
    glow:     '0 0 50px -12px rgba(245,158,11,0.15), 0 1px 0 0 rgba(245,158,11,0.10) inset',
    bar:      'from-amber-500 via-yellow-400 to-amber-300',
    icon:     <AlertTriangle className="w-5 h-5 text-amber-400" />,
    quote:    'border-amber-500/20 bg-amber-500/[0.04]',
    leftBar:  'bg-amber-400',
    dot:      'bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.6)]',
    label:    'MEDIUM RISK',
    dotColor: '#fbbf24',
  },
  Low: {
    badge:    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 ring-1 ring-emerald-500/10',
    card:     'border-emerald-500/20',
    glow:     '0 0 50px -12px rgba(16,185,129,0.10)',
    bar:      'from-emerald-600 via-green-500 to-emerald-400',
    icon:     <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
    quote:    'border-emerald-500/20 bg-emerald-500/[0.04]',
    leftBar:  'bg-emerald-400',
    dot:      'bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]',
    label:    'LOW RISK',
    dotColor: '#34d399',
  },
  None: {
    badge:    'bg-slate-500/10 text-slate-400 border border-slate-500/20 ring-1 ring-slate-500/10',
    card:     'border-slate-700/40',
    glow:     '0 0 30px -12px rgba(100,116,139,0.08)',
    bar:      'from-slate-600 to-slate-500',
    icon:     <CheckCircle2 className="w-5 h-5 text-slate-400" />,
    quote:    'border-slate-600/20 bg-slate-500/[0.04]',
    leftBar:  'bg-slate-500',
    dot:      'bg-slate-400',
    label:    'NO RISK',
    dotColor: '#94a3b8',
  },
};

const getRisk = (level = 'Low') => RISK[level] || RISK.Low;

// ─── Risk Badge ───────────────────────────────────────────────────────────────
const RiskBadge = ({ level }) => {
  const r = getRisk(level);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-black tracking-[0.14em] ${r.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${r.dot}`} />
      {r.label}
    </span>
  );
};

// ─── Audit Card ───────────────────────────────────────────────────────────────
const AuditCard = ({ result, index }) => {
  const r = getRisk(result.riskLevel);
  return (
    <div
      className={`animate-fadeUp relative flex bg-slate-900/70 border rounded-2xl overflow-hidden card-lift backdrop-blur-sm ${r.card}`}
      style={{
        boxShadow: r.glow,
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Left accent bar */}
      <div className={`w-[3px] flex-shrink-0 ${r.leftBar} opacity-80`} />

      <div className="flex-1 p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/40 flex items-center justify-center flex-shrink-0 shadow-sm">
              {r.icon}
            </div>
            <div>
              <p className="text-[9.5px] text-slate-600 font-bold uppercase tracking-[0.16em] mb-1">
                Finding #{String(index + 1).padStart(2, '0')}
              </p>
              <RiskBadge level={result.riskLevel} />
            </div>
          </div>
        </div>

        {/* Gradient top bar */}
        <div className={`h-px w-full bg-gradient-to-r ${r.bar} opacity-30 mb-4 rounded-full`} />

        {/* Summary */}
        <div className="mb-4">
          <p className="text-[9.5px] font-bold text-slate-600 uppercase tracking-[0.14em] flex items-center gap-1.5 mb-2">
            <BarChart3 className="w-3 h-3" />
            Compliance Summary
          </p>
          <p className="text-slate-300 text-[13.5px] leading-[1.85] font-[450]">
            {result.riskSummary}
          </p>
        </div>

        {/* Exact Quote */}
        {result.exactQuote && result.exactQuote !== 'N/A' && (
          <div className={`rounded-xl border p-4 ${r.quote}`}>
            <p className="text-[9.5px] font-bold text-slate-600 uppercase tracking-[0.14em] flex items-center gap-1.5 mb-3">
              <Quote className="w-3 h-3" />
              Exact Contract Clause
            </p>
            <blockquote className={`border-l-2 ${r.leftBar} border-opacity-60 pl-3.5`}
              style={{ borderLeftColor: r.dotColor }}>
              <p className="text-slate-400 text-[12.5px] font-mono leading-[1.8] italic">
                "{result.exactQuote}"
              </p>
            </blockquote>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Scanning / Loading State ─────────────────────────────────────────────────
const ScanningState = () => (
  <div className="animate-fadeIn my-6 border border-blue-500/15 rounded-2xl overflow-hidden bg-slate-900/60 backdrop-blur-md">
    {/* Moving scan line */}
    <div className="relative h-[2px] w-full overflow-hidden bg-slate-800/60">
      <div className="scan-line absolute inset-0 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />
    </div>

    <div className="p-12 sm:p-16 flex flex-col items-center gap-6">
      {/* Pulsing icon */}
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-blue-500/15 animate-ping" style={{ animationDuration: '2s' }} />
        <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-blue-500/20 flex items-center justify-center relative z-10 shadow-lg shadow-blue-500/10">
          <FileSearch className="w-7 h-7 text-blue-400" />
        </div>
        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 border border-blue-500/30 flex items-center justify-center z-20">
          <Loader2 className="w-3 h-3 text-blue-400 animate-spin-slow" />
        </div>
      </div>

      <div className="text-center space-y-2">
        <p className="text-white font-bold text-xl tracking-tight">Scanning Documents…</p>
        <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
          Querying Pinecone vector database · retrieving relevant clauses ·
          cross-referencing compliance rules via Gemini AI
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-6 flex-wrap justify-center">
        {[
          { label: 'Vector Search', delay: '0ms' },
          { label: 'Clause Retrieval', delay: '300ms' },
          { label: 'AI Analysis', delay: '600ms' },
        ].map(({ label, delay }) => (
          <div key={label} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span
              className="w-1.5 h-1.5 rounded-full bg-blue-500"
              style={{ animation: `blink 1.5s ease-in-out ${delay} infinite` }}
            />
            {label}
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Error State ──────────────────────────────────────────────────────────────
const ErrorState = ({ message }) => (
  <div className="animate-fadeIn my-6 border border-red-500/25 bg-red-500/[0.04] rounded-2xl p-6 sm:p-7 flex items-start gap-5">
    <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
      <AlertCircle className="w-5 h-5 text-red-400" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-red-400 font-bold text-sm mb-1.5">Analysis Failed</p>
      <p className="text-slate-400 text-sm leading-relaxed break-words">{message}</p>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
        <span>Server expected at</span>
        <code className="bg-slate-800 border border-slate-700/60 text-slate-400 px-2 py-0.5 rounded font-mono text-[11px]">
          localhost:3000
        </code>
      </div>
    </div>
  </div>
);

// ─── Results Summary Banner ───────────────────────────────────────────────────
const ResultsBanner = ({ results, query, timestamp }) => {
  const high   = results.filter(r => r.riskLevel === 'High').length;
  const medium = results.filter(r => r.riskLevel === 'Medium').length;
  const low    = results.filter(r => !['High', 'Medium'].includes(r.riskLevel)).length;
  const overallRisk = high > 0 ? 'High' : medium > 0 ? 'Medium' : 'Low';
  const r = getRisk(overallRisk);

  return (
    <div
      className={`animate-fadeUp border rounded-2xl overflow-hidden bg-slate-900/80 backdrop-blur-sm ${r.card}`}
      style={{ boxShadow: r.glow }}
    >
      {/* Gradient top stripe */}
      <div className={`h-[3px] bg-gradient-to-r ${r.bar}`} />

      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[9.5px] font-black text-blue-400 uppercase tracking-[0.16em]">
              Compliance Audit Report
            </span>
          </div>
          <p className="text-white font-semibold text-sm leading-relaxed">
            {results.length} finding{results.length !== 1 ? 's' : ''} for:{' '}
            <span className="text-slate-400 italic font-normal">"{query}"</span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {high   > 0 && <Pill color="red"     count={high}   label="High" />}
          {medium > 0 && <Pill color="amber"   count={medium} label="Medium" />}
          {low    > 0 && <Pill color="emerald" count={low}    label="Low/None" />}
          <span className="flex items-center gap-1.5 text-[11px] text-slate-600">
            <Clock className="w-3 h-3" />
            {timestamp}
          </span>
        </div>
      </div>
    </div>
  );
};

const Pill = ({ color, count, label }) => {
  const colors = {
    red:     'text-red-400',
    amber:   'text-amber-400',
    emerald: 'text-emerald-400',
  };
  const dotColors = {
    red:     'bg-red-500',
    amber:   'bg-amber-500',
    emerald: 'bg-emerald-500',
  };
  return (
    <span className={`flex items-center gap-1.5 text-[11px] font-bold ${colors[color]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[color]}`} />
      {count} {label}
    </span>
  );
};

// ─── Trust Badge ──────────────────────────────────────────────────────────────
const TrustBadge = ({ icon, text }) => (
  <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
    <span className="text-slate-600">{icon}</span>
    {text}
  </div>
);

// ─── Feature Step Card ────────────────────────────────────────────────────────
const StepCard = ({ icon, iconBg, step, title, body, delay }) => (
  <div
    className="animate-fadeUp group bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 cursor-default"
    style={{ animationDelay: delay }}
  >
    <div className="flex items-start justify-between mb-5">
      <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300`}>
        {icon}
      </div>
      <span className="text-3xl font-black text-slate-800/80 leading-none select-none">{step}</span>
    </div>
    <p className="text-white font-bold text-[14.5px] mb-1.5 tracking-tight">{title}</p>
    <p className="text-slate-500 text-[12.5px] leading-[1.75]">{body}</p>
  </div>
);

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [query,       setQuery]       = useState('');
  const [status,      setStatus]      = useState('idle');
  const [results,     setResults]     = useState([]);
  const [error,       setError]       = useState('');
  const [timestamp,   setTimestamp]   = useState('');
  const [submitQuery, setSubmitQuery] = useState('');
  const textRef = useRef(null);

  // Auto-focus on mount
  useEffect(() => {
    setTimeout(() => textRef.current?.focus(), 300);
  }, []);

  const wordCount = query.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || status === 'loading') return;

    const q = query.trim();
    setStatus('loading');
    setError('');
    setResults([]);
    setSubmitQuery(q);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);

      const res = await fetch('http://localhost:3000/api/analyze', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ query: q }),
        signal:  controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Server error ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Unexpected response format from the server.');

      setResults(data);
      setTimestamp(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      setStatus('success');
    } catch (err) {
      setError(
        err.name === 'AbortError'
          ? 'Request timed out after 30 seconds. The server may be overloaded or unreachable.'
          : err.message || 'An unexpected error occurred.'
      );
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResults([]);
    setError('');
    setQuery('');
    setTimeout(() => textRef.current?.focus(), 80);
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-white antialiased">

      {/* ── Background layers ── */}
      <div className="fixed inset-0 pointer-events-none select-none" aria-hidden="true">
        {/* Dot grid */}
        <div className="absolute inset-0 dot-grid opacity-60" />
        {/* Top radial glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px]"
          style={{
            background: 'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(59,130,246,0.09) 0%, transparent 70%)',
          }}
        />
        {/* Bottom soft glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]"
          style={{
            background: 'radial-gradient(ellipse 60% 60% at 50% 100%, rgba(139,92,246,0.05) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* ═══════════════════════════════════════════
          STICKY NAVBAR
      ═══════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 border-b border-white/[0.05]"
        style={{ background: 'rgba(7,11,18,0.82)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[60px] flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-[10px] flex items-center justify-center shadow-lg shadow-blue-500/25 flex-shrink-0">
              <Scale className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-[14.5px] tracking-tight text-white">LegalAI</span>
            <span className="hidden sm:block h-3.5 w-px bg-slate-700/80 mx-0.5" />
            <span className="hidden sm:block text-slate-500 text-[11.5px] font-medium">Contract Compliance Auditor</span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
              <span>Powered by</span>
              <span className="text-slate-400 font-semibold">Gemini 2.5 Flash</span>
              <span className="text-slate-700 mx-0.5">·</span>
              <span className="text-slate-400 font-semibold">Pinecone RAG</span>
            </div>

            <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              AI Online
            </div>
          </div>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-5 sm:px-8">

        {/* ═══════════════════════════════════════════
            HERO SECTION
        ═══════════════════════════════════════════ */}
        <section className="pt-20 pb-16 text-center">

          {/* Eyebrow */}
          <div className="animate-fadeUp inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10.5px] font-black px-4 py-2 rounded-full mb-8 uppercase tracking-[0.14em]">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Contract Intelligence
          </div>

          {/* Headline */}
          <h1 className="animate-fadeUp-d1 text-5xl sm:text-6xl lg:text-[5rem] font-black tracking-[-0.035em] leading-[1.06] mb-6">
            Never Miss a<br />
            <span className="text-shimmer">Hidden Clause</span>
            <span className="text-white"> Again.</span>
          </h1>

          {/* Sub-headline */}
          <p className="animate-fadeUp-d2 text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10 font-[400]">
            Our AI agent instantly audits your contracts for buried liabilities,
            penalty clauses, and compliance risks — surfacing the{' '}
            <span className="text-slate-300 font-medium">exact text that matters</span>, in seconds.
          </p>

          {/* Scroll CTA */}
          <div className="animate-fadeUp-d3 flex items-center justify-center gap-2 text-slate-500 text-sm font-medium mb-12">
            <ArrowDown className="w-4 h-4 text-blue-500 animate-bounce" style={{ animationDuration: '2s' }} />
            Paste your contract below to begin the audit
          </div>

          {/* Trust badges */}
          <div className="animate-fadeUp-d4 flex items-center justify-center gap-4 sm:gap-6 flex-wrap border-t border-slate-800/80 pt-8">
            <TrustBadge icon={<Lock className="w-3.5 h-3.5" />}     text="Secure & Private" />
            <span className="text-slate-800">|</span>
            <TrustBadge icon={<Zap className="w-3.5 h-3.5" />}      text="~3s Analysis" />
            <span className="text-slate-800">|</span>
            <TrustBadge icon={<Gavel className="w-3.5 h-3.5" />}    text="Legal-Grade AI" />
            <span className="text-slate-800">|</span>
            <TrustBadge icon={<Building2 className="w-3.5 h-3.5" />} text="Enterprise Ready" />
            <span className="text-slate-800">|</span>
            <TrustBadge icon={<Star className="w-3.5 h-3.5" />}     text="Gemini 2.5 Flash" />
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            AUDIT INPUT CARD
        ═══════════════════════════════════════════ */}
        <section className="mb-10">
          <div className="relative">
            {/* Outer glow */}
            <div
              className="absolute -inset-px rounded-2xl pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(139,92,246,0.12) 50%, rgba(59,130,246,0.10) 100%)',
                filter: 'blur(1px)',
              }}
            />
            <div
              className="absolute -inset-3 rounded-3xl pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at 50% 100%, rgba(59,130,246,0.10) 0%, transparent 70%)',
              }}
            />

            {/* Main card */}
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl"
              style={{
                background: 'rgba(11,16,27,0.90)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(255,255,255,0.07)',
                boxShadow: '0 32px 64px -16px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset',
              }}
            >
              {/* Card header */}
              <div className="flex items-center gap-3.5 px-6 sm:px-8 py-5 border-b border-white/[0.05]">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <FileSearch className="w-4.5 h-4.5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-[14.5px] tracking-tight">Interactive Audit Zone</p>
                  <p className="text-slate-500 text-[11.5px] mt-0.5">
                    Paste a contract snippet or ask a natural language question
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-600">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Analyzed by Gemini 2.5 Flash</span>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Textarea area */}
                <div className="relative focus-ring rounded-none">
                  <textarea
                    ref={textRef}
                    id="audit-query"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    disabled={status === 'loading'}
                    rows={7}
                    placeholder={
                      "e.g. What are the early termination penalties?\n" +
                      "e.g. Does this contract auto-renew without notice?\n" +
                      "e.g. Are there any hidden indemnification clauses?"
                    }
                    className="w-full px-6 sm:px-8 py-6 text-slate-200 text-[14px] leading-[1.9] resize-none disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: 'transparent', outline: 'none', fontFamily: 'inherit' }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e);
                    }}
                  />
                  {/* Char counter bottom-right of textarea */}
                  {query.length > 0 && (
                    <div className="absolute bottom-3 right-5 text-[10.5px] text-slate-700 font-mono pointer-events-none select-none">
                      {wordCount}w
                    </div>
                  )}
                </div>

                {/* Card footer */}
                <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-t border-white/[0.05] flex-wrap">
                  {/* Status text */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                        status === 'loading' ? 'bg-blue-400' : query.length > 0 ? 'bg-slate-600' : 'bg-slate-800'
                      }`}
                      style={status === 'loading' ? { animation: 'blink 1s ease-in-out infinite' } : {}}
                    />
                    <span className="text-[11px] text-slate-600 font-medium">
                      {status === 'loading'
                        ? 'Analysis in progress…'
                        : query.length > 0
                          ? `${wordCount} word${wordCount !== 1 ? 's' : ''} · Ctrl+Enter to submit`
                          : 'Enter your query to begin'}
                    </span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2.5">
                    {(status === 'success' || status === 'error') && (
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 text-[12px] text-slate-500 hover:text-slate-300 transition-colors px-3.5 py-2 rounded-xl hover:bg-slate-800/80 font-semibold"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        New Query
                      </button>
                    )}
                    <button
                      type="submit"
                      id="submit-audit"
                      disabled={!query.trim() || status === 'loading'}
                      className="btn-glow group relative inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none text-white font-bold text-[13px] px-5 py-2.5 rounded-xl transition-all duration-200"
                    >
                      {status === 'loading' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin-slow" />
                          Scanning…
                        </>
                      ) : (
                        <>
                          Run Compliance Audit
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            DYNAMIC STATES
        ═══════════════════════════════════════════ */}
        {status === 'loading' && <ScanningState />}
        {status === 'error'   && <ErrorState message={error} />}

        {/* ═══════════════════════════════════════════
            RESULTS DASHBOARD
        ═══════════════════════════════════════════ */}
        {status === 'success' && results.length > 0 && (
          <section className="mb-16">
            <ResultsBanner results={results} query={submitQuery} timestamp={timestamp} />
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {results.map((result, i) => (
                <AuditCard key={i} result={result} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Empty success */}
        {status === 'success' && results.length === 0 && (
          <div className="animate-fadeIn mb-16 text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/5">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="text-xl font-bold text-slate-300 mb-2 tracking-tight">No Findings Returned</p>
            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              The AI found no relevant clauses matching your query. Try a different question.
            </p>
            <button
              onClick={handleReset}
              className="mt-6 inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try another query
            </button>
          </div>
        )}

        {/* ═══════════════════════════════════════════
            HOW IT WORKS (idle only)
        ═══════════════════════════════════════════ */}
        {status === 'idle' && (
          <section className="pb-20">
            <div className="text-center mb-10">
              <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.18em] mb-3">How It Works</p>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Audit-grade AI in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StepCard
                step="01"
                title="Paste or Ask"
                body="Drop in a contract clause or ask a plain English question about your uploaded documents."
                icon={<FileText className="w-5 h-5 text-blue-400" />}
                iconBg="bg-blue-500/10 border border-blue-500/20"
                delay="0ms"
              />
              <StepCard
                step="02"
                title="AI Scans & Retrieves"
                body="Pinecone vector search finds the most relevant clauses. Gemini AI cross-references for compliance risks."
                icon={<Brain className="w-5 h-5 text-violet-400" />}
                iconBg="bg-violet-500/10 border border-violet-500/20"
                delay="80ms"
              />
              <StepCard
                step="03"
                title="Review Findings"
                body="Each risk is classified, summarized, and the exact offending clause is highlighted for your review."
                icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
                iconBg="bg-emerald-500/10 border border-emerald-500/20"
                delay="160ms"
              />
            </div>
          </section>
        )}
      </main>

      {/* ═══════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════ */}
      <footer className="border-t border-slate-800/50 py-8">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center shadow-sm">
              <Scale className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-[12px] text-slate-400 tracking-tight">LegalAI</span>
          </div>

          <p className="text-slate-700 text-[11px] text-center leading-relaxed">
            Contract Compliance Auditor · Gemini 2.5 Flash · Pinecone RAG · Built for enterprise legal teams
          </p>

          <div className="flex items-center gap-1.5 text-emerald-500 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            All systems operational
          </div>
        </div>
      </footer>
    </div>
  );
}
