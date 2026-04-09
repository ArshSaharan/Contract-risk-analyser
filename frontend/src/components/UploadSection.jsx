import { useState } from 'react';

export default function UploadSection({ onUpload, loading }) {
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="upload-container">
      <div 
        className="upload-dropzone" 
        onDrop={handleDrop} 
        onDragOver={handleDragOver}
        onClick={() => document.getElementById('fileUpload').click()}
      >
        <div className="upload-icon">📄</div>
        <p>{file ? file.name : "Drag & Drop your contract document here"}</p>
        <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: "var(--text-muted)" }}>Supports PDFs, Word Docs (.docx), Text Files (.txt, .md)</p>
        <input 
          type="file" 
          id="fileUpload" 
          accept=".pdf,.doc,.docx,.txt,.md,.csv" 
          style={{ display: 'none' }} 
          onChange={handleFileChange}
        />
      </div>
      
      <div style={{ textAlign: 'center' }}>
        <button 
          className="upload-btn" 
          onClick={() => onUpload(file)} 
          disabled={!file || loading}
        >
          {loading ? "Analyzing..." : "Analyze Contract"}
        </button>
      </div>
    </div>
  );
}
