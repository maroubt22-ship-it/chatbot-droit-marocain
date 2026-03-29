import { useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

function formatSources(sources = []) {
  if (!sources.length) return null;
  return `Sources: ${[...new Set(sources)].join(', ')}`;
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.map((msg) => ({ role: msg.role, content: msg.content }))
        })
      });

      const data = await response.json();
      const replyText = data?.reply || 'No response received.';
      const sourcesText = formatSources(data?.sources || []);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: replyText, sources: sourcesText }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Erreur: impossible de contacter le serveur local.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setInput('');
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Local AI Chatbot</p>
          <h1>Moroccan Law Assistant</h1>
          <p className="subtitle">FR/AR - Reasoned legal analysis with local PDFs</p>
        </div>
        <button className="ghost" onClick={handleReset} type="button">
          Reset chat
        </button>
      </header>

      <main className="chat" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="empty">
            <p>Posez votre question juridique en francais ou en arabe.</p>
            <p>Le bot analysera la situation et proposera une reponse structuree.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={`${msg.role}-${index}`} className={`bubble ${msg.role}`}>
              <p>{msg.content}</p>
              {msg.sources && <span className="sources">{msg.sources}</span>}
            </div>
          ))
        )}

        {loading && (
          <div className="bubble assistant typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
      </main>

      <footer className="composer">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ecrivez votre question..."
          rows={2}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()}>
          Envoyer
        </button>
      </footer>
    </div>
  );
}
