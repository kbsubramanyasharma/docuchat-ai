import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState({ state: 'idle', message: '' }); 
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  const handleUpload = async () => {
    if (!file) {
      setUploadStatus({ state: 'error', message: "Please select a file first!" });
      setTimeout(() => setUploadStatus({ state: 'idle', message: '' }), 3000);
      return;
    }
    
    setUploadStatus({ state: 'uploading', message: "Uploading & Processing..." });
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:8000/upload-document", formData);
      setUploadStatus({ state: 'success', message: `Successfully processed! Database saved ${response.data.chunks_saved_to_db} chunks.` });
    } catch (error) {
      console.error(error);
      setUploadStatus({ state: 'error', message: "Upload failed. Backend offline or returning error." });
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) return;

    const newHistory = [...chatHistory, { role: "user", text: question }];
    setChatHistory(newHistory);
    setQuestion(""); 
    setIsLoading(true);

    try {
      const response = await axios.post(`http://localhost:8000/ask-question?question=${encodeURIComponent(question)}`);
      setChatHistory([...newHistory, { role: "ai", text: response.data.answer }]);
    } catch (error) {
      console.error(error);
      setChatHistory([...newHistory, { role: "ai", text: "Error: Could not connect to the backend to get an answer." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar Area */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="title">DocuChat AI</h1>
          <p className="subtitle">Your intelligent document assistant. Upload a file below to begin.</p>
        </div>

        <div className="upload-section glass-panel">
          <h3>Upload Document</h3>
          <p className="help-text">Select a PDF to analyze</p>
          
          <label className="file-upload-btn">
            <input 
              type="file" 
              accept=".pdf" 
              style={{ display: 'none' }}
              onChange={(e) => setFile(e.target.files[0])} 
            />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <span style={{flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
              {file ? file.name : 'Choose PDF file...'}
            </span>
          </label>
          
          <button 
            className="btn btn-primary" 
            onClick={handleUpload}
            disabled={!file || uploadStatus.state === 'uploading'}
          >
            {uploadStatus.state === 'uploading' ? (
              <svg className="spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
            )}
            Process Database
          </button>

          {uploadStatus.message && (
            <div className={`status-badge status-${uploadStatus.state}`}>
              {uploadStatus.state === 'success' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink:0}}><polyline points="20 6 9 17 4 12"></polyline></svg>}
              {uploadStatus.state === 'error' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink:0}}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>}
              <span style={{fontSize: '0.85rem'}}>{uploadStatus.message}</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-main">
        <div className="chat-history">
          <div className="chat-history-inner">
            {chatHistory.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                </div>
                <h2>How can I help you today?</h2>
                <p>Upload a PDF document from the sidebar and ask me anything about it.</p>
              </div>
            ) : (
              chatHistory.map((msg, index) => (
                <div key={index} className={`message ${msg.role}`}>
                  <span className="message-role">
                    {msg.role === 'user' ? (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg> You</>
                    ) : (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg> AI Assistant</>
                    )}
                  </span>
                  <div className="message-bubble">
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="message ai">
                <span className="message-role">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg> AI Assistant
                </span>
                <div className="message-bubble typing-indicator">
                  <div className="dot"></div>
                  <div className="dot"></div>
                  <div className="dot"></div>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>
        </div>

        <div className="input-container-wrapper">
          <div className="input-area">
            <input
              type="text"
              className="chat-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askQuestion()}
              placeholder="Ask a question about your document..."
              disabled={isLoading}
            />
            <button 
              className="send-btn" 
              onClick={askQuestion}
              disabled={!question.trim() || isLoading}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;