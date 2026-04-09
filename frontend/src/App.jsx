import { useState } from 'react';
import UploadSection from './components/UploadSection';
import RiskSummary from './components/RiskSummary';
import ContractQuery from './components/ContractQuery';

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file) => {
    setLoading(true);
    setReport(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setReport(data);
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to analyze the contract. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Contract Risk Analyzer</h1>
        <p>AI-Powered Legal Document Risk Assessment</p>
      </header>

      <div className="layout-grid">
        <div className="glass-panel">
          <h2 style={{marginBottom: "1rem"}}>Upload Contract (PDF, DOCX, TXT)</h2>
          <UploadSection onUpload={handleUpload} loading={loading} />
          
          <div style={{ marginTop: '2rem' }}>
            <h2 style={{marginBottom: "1rem"}}>Risk Summary</h2>
            <RiskSummary report={report} loading={loading} />
          </div>
        </div>

        <div className="glass-panel">
          <h2 style={{marginBottom: "1rem"}}>Ask the Contract</h2>
          <ContractQuery />
        </div>
      </div>
    </div>
  );
}

export default App;
