import { useState, useRef, useEffect } from 'react';

export default function ContractQuery() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Hello! I am your AI agent. Ask me any details about the uploaded contract!' }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userQuery = query;
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setQuery('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userQuery })
      });
      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: data.answer,
        sources: data.results
      }]);
    } catch (err) {
      console.error("Query err:", err);
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I couldn't reach the server. Make sure the backend is running." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="query-container" style={{ display: 'flex', flexDirection: 'column', height: '450px' }}>
      <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', paddingRight: '0.5rem' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ 
            marginBottom: '1rem', 
            textAlign: msg.role === 'user' ? 'right' : 'left' 
          }}>
            <div style={{
              display: 'inline-block',
              maxWidth: '85%',
              padding: '0.8rem 1rem',
              borderRadius: '12px',
              backgroundColor: msg.role === 'user' ? 'var(--primary-accent)' : 'rgba(255,255,255,0.05)',
              color: 'white',
              border: msg.role === 'bot' ? '1px solid var(--border-color)' : 'none',
              textAlign: 'left'
            }}>
              <div style={{ lineHeight: '1.5' }}>{msg.content}</div>
              
              {/* Optional: Show source contexts if any */}
              {msg.sources && msg.sources.length > 0 && (
                <div style={{ 
                  fontSize: '0.75rem', 
                  color: 'var(--text-muted)', 
                  borderTop: '1px solid rgba(255,255,255,0.1)', 
                  paddingTop: '0.5rem', 
                  marginTop: '0.8rem' 
                }}>
                  <strong>Referenced Clause:</strong>
                  <div style={{ marginTop: '0.3rem', fontStyle: 'italic' }}>
                    "{msg.sources[0].content.substring(0, 100)}..."
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ textAlign: 'left' }}>
            <div style={{
              display: 'inline-block',
              padding: '0.8rem 1rem',
              borderRadius: '12px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              color: 'var(--text-muted)'
            }}>
              Analyzing document...
              <span className="loader" style={{ width: '15px', height: '15px', borderWidth: '2px', marginLeft: '10px', verticalAlign: 'middle', margin: '0 0 0 10px' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSearch} className="chat-input-container" style={{ marginBottom: 0 }}>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type your question..." 
          className="chat-input"
        />
        <button type="submit" className="chat-submit" disabled={loading || !query.trim()}>
          {loading ? "..." : "Ask"}
        </button>
      </form>
    </div>
  );
}
