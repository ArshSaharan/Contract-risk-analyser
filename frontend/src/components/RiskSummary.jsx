export default function RiskSummary({ report, loading }) {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <div className="loader"></div>
        <p style={{color: "var(--text-muted)"}}>Analyzing document and identifying risks...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="empty-state">
        <p>No document analyzed yet. Upload a PDF to see the risk report.</p>
      </div>
    );
  }

  if (report.total_chunks === 0) {
    return (
      <div className="risk-card Medium" style={{ textAlign: 'center' }}>
        <h3 style={{marginBottom: "0.5rem"}}>⚠️ No Readable Text Found</h3>
        <p style={{color: "var(--text-muted)"}}>This PDF appears to be a scanned photo. The AI cannot read the text.</p>
      </div>
    );
  }

  if (!report.risks_found || report.risks_found.length === 0) {
    return (
      <div className="risk-card Low" style={{ textAlign: 'center' }}>
        <h3 style={{marginBottom: "0.5rem"}}>✅ No High/Medium Risks Detected</h3>
        <p style={{color: "var(--text-muted)"}}>The scanned sections of the contract appear to be standard based on our criteria.</p>
      </div>
    );
  }

  return (
    <div className="risk-summary-container">
      <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
        Found <strong>{report.risks_found.length}</strong> potentially risky clauses.
      </div>
      
      {report.risks_found.map((risk, idx) => (
        <div key={idx} className={`risk-card ${risk.risk_data.risk_level}`}>
          <div className="risk-header">
            <span className="risk-type-title">{risk.risk_data.clause_type}</span>
            <span className={`badge ${risk.risk_data.risk_level}`}>
              {risk.risk_data.risk_level} Risk
            </span>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Confidence Level: {(risk.risk_data.confidence * 100).toFixed(1)}%
          </div>
          <div className="clause-text">"{risk.text}"</div>
        </div>
      ))}
    </div>
  );
}
