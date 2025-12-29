import { useState, useEffect, useRef } from 'react';
import './index.css';

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI Education and Career Guide. How can I help you today? You can ask about academic streams, exams like JEE/NEET, or study abroad options.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content }),
      });

      const data = await response.json();
      const botMessage = { role: 'assistant', content: data.answer };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting to the server. Please ensure the backend is running." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <header style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--glass-border)',
        backdropFilter: 'blur(10px)',
        backgroundColor: 'var(--glass-bg)',
        zIndex: 10
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, background: 'linear-gradient(90deg, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          EduPath AI
        </h1>
      </header>

      {/* Chat Area */}
      <main style={{
        flex: 1,
        overflowY: 'auto',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
      }}>
        {messages.map((msg, idx) => (
          <div key={idx} className="animate-fade-in" style={{
            display: 'flex',
            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '80%',
              padding: '1rem 1.5rem',
              borderRadius: '1rem',
              borderBottomRightRadius: msg.role === 'user' ? '0.2rem' : '1rem',
              borderBottomLeftRadius: msg.role === 'assistant' ? '0.2rem' : '1rem',
              backgroundColor: msg.role === 'user' ? 'var(--user-msg-bg)' : 'var(--bot-msg-bg)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              color: '#fff',
              whiteSpace: 'pre-wrap'
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '1rem', backgroundColor: 'var(--bot-msg-bg)', borderRadius: '1rem', display: 'flex', gap: '0.5rem' }}>
              <div className="typing-dot" style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%', animationDelay: '0s' }} />
              <div className="typing-dot" style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%', animationDelay: '0.2s' }} />
              <div className="typing-dot" style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%', animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer style={{
        padding: '1.5rem',
        borderTop: '1px solid var(--glass-border)',
        backdropFilter: 'blur(10px)',
        backgroundColor: 'var(--glass-bg)'
      }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', maxWidth: '800px', margin: '0 auto' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about careers, exams, or colleges..."
            style={{
              flex: 1,
              padding: '1rem',
              borderRadius: '0.75rem',
              border: '1px solid var(--glass-border)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: '#fff',
              fontSize: '1rem',
              outline: 'none',
              transition: 'all 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent-color)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
          />
          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: '0 2rem',
              borderRadius: '0.75rem',
              border: 'none',
              backgroundColor: 'var(--accent-color)',
              color: '#0f172a',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'transform 0.1s',
            }}
            onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
            onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
          >
            Send
          </button>
        </form>
      </footer>
    </div>
  );
}

export default App;
