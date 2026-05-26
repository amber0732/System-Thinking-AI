import React, { useState } from 'react';

// --- Sub-components for modularity ---

const RiskBadge = ({ level }) => {
  const levelLower = level?.toLowerCase() || 'none';
  const config = {
    high:   { label: 'HIGH RISK',   className: 'badge badge--high' },
    medium: { label: 'MEDIUM RISK', className: 'badge badge--medium' },
    low:    { label: 'LOW RISK',    className: 'badge badge--low' },
    none:   { label: 'NO RISK',     className: 'badge badge--none' },
  };
  const { label, className } = config[levelLower] || config.none;
  return <span className={className}>{label}</span>;
};

const RiskIcon = ({ level }) => {
  const levelLower = level?.toLowerCase() || 'none';
  const icons = {
    high:   '⛔',
    medium: '⚠️',
    low:    '✅',
    none:   '✅',
  };
  return <span className="risk-icon">{icons[levelLower] || icons.none}</span>;
};

const AuditCard = ({ result, index }) => {
  const levelLower = result.riskLevel?.toLowerCase() || 'none';
  return (
    <div className={`audit-card audit-card--${levelLower}`}>
      <div className="audit-card__header">
        <div className="audit-card__title-group">
          <RiskIcon level={result.riskLevel} />
          <span className="audit-card__finding-label">Finding #{index + 1}</span>
        </div>
        <RiskBadge level={result.riskLevel} />
      </div>

      <div className="audit-card__body">
        <div className="audit-card__summary-section">
          <p className="audit-card__section-label">
            <svg viewBox="0 0 16 16" fill="currentColor" className="section-icon"><path d="M14 1H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4l2 2 2-2h4a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM5 7h6v1H5V7zm0-2h6v1H5V5z"/></svg>
            Compliance Summary
          </p>
          <p className="audit-card__summary-text">{result.riskSummary}</p>
        </div>

        {result.exactQuote && result.exactQuote !== 'N/A' && (
          <div className="audit-card__quote-section">
            <p className="audit-card__section-label">
              <svg viewBox="0 0 16 16" fill="currentColor" className="section-icon"><path d="M12 12a1 1 0 0 0 1-1V4.5L9.5 1H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h8zm-7-4.5h6v1H5v-1zm0 2h4v1H5v-1z"/></svg>
              Exact Contract Clause
            </p>
            <blockquote className={`quote-block quote-block--${levelLower}`}>
              <span className="quote-mark">"</span>
              {result.exactQuote}
              <span className="quote-mark">"</span>
            </blockquote>
          </div>
        )}
      </div>
    </div>
  );
};

const LoadingSpinner = () => (
  <div className="loading-overlay">
    <div className="spinner-ring">
      <div></div><div></div><div></div><div></div>
    </div>
    <p className="loading-text">Running Compliance Analysis...</p>
    <p className="loading-subtext">Searching vector database and cross-referencing clauses</p>
  </div>
);

const ReportHeader = ({ query, resultCount, timestamp }) => (
  <div className="report-header">
    <div className="report-header__meta">
      <span className="report-header__label">COMPLIANCE AUDIT REPORT</span>
      <span className="report-header__timestamp">{timestamp}</span>
    </div>
    <h2 className="report-header__query">"{query}"</h2>
    <div className="report-header__stats">
      <div className="stat-chip">
        <span className="stat-chip__value">{resultCount}</span>
        <span className="stat-chip__label">Finding{resultCount !== 1 ? 's' : ''}</span>
      </div>
      <div className="stat-chip">
        <span className="stat-chip__value">AI</span>
        <span className="stat-chip__label">Gemini Powered</span>
      </div>
    </div>
  </div>
);


// --- Main Component ---

function AnalysisResults() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportMeta, setReportMeta] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResults([]);
    setReportMeta(null);

    try {
      const response = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'The analysis server returned an error.');
      }

      const data = await response.json();
      setResults(data);
      setReportMeta({
        query,
        timestamp: new Date().toLocaleString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        }),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const highestRiskLevel = results.reduce((acc, r) => {
    const order = { high: 3, medium: 2, low: 1, none: 0 };
    const current = order[r.riskLevel?.toLowerCase()] || 0;
    return current > (order[acc] || 0) ? r.riskLevel?.toLowerCase() : acc;
  }, 'none');

  return (
    <div className="dashboard">
      {/* Input Panel */}
      <div className="input-panel">
        <div className="input-panel__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        </div>
        <h3 className="input-panel__title">Query Contract Document</h3>
        <p className="input-panel__subtitle">
          Ask a specific question about your uploaded contract to identify risks and compliance issues.
        </p>
        <form onSubmit={handleSubmit} className="query-form">
          <div className="textarea-wrapper">
            <textarea
              id="query-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. What are the termination clauses? Are there any auto-renewal penalties?"
              rows="5"
              required
              disabled={loading}
            />
          </div>
          <button type="submit" className="analyze-btn" disabled={loading || !query.trim()}>
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Analyzing...
              </>
            ) : (
              <>
                <svg viewBox="0 0 20 20" fill="currentColor" className="btn-icon"><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" /></svg>
                Run Compliance Analysis
              </>
            )}
          </button>
        </form>
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner />}

      {/* Error State */}
      {error && !loading && (
        <div className="error-banner" role="alert">
          <svg viewBox="0 0 20 20" fill="currentColor" className="error-banner__icon"><path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" /></svg>
          <div>
            <p className="error-banner__title">Analysis Failed</p>
            <p className="error-banner__body">{error}</p>
          </div>
        </div>
      )}

      {/* Results Section */}
      {results.length > 0 && reportMeta && !loading && (
        <div className="report-section">
          <div className={`report-risk-bar report-risk-bar--${highestRiskLevel}`}>
            <span>Overall Risk Assessment:</span>
            <strong>{highestRiskLevel.toUpperCase()}</strong>
          </div>
          <ReportHeader
            query={reportMeta.query}
            resultCount={results.length}
            timestamp={reportMeta.timestamp}
          />
          <div className="audit-cards-grid">
            {results.map((result, index) => (
              <AuditCard key={index} result={result} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisResults;
