import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, ChevronDown } from 'lucide-react';

const API = 'http://localhost:5000/api';

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { type: 'bot', text: "👋 Hi! I'm **Cura**, your TeleCura health assistant!\n\nHow can I help you today?", quickReplies: ['Book Appointment', 'Order Medicines', 'Video Consult', 'Payment Help', 'Lab Tests'] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) { setUnread(0); setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior:'smooth' }), 100); }
  }, [open, messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMessages(m => [...m, { type:'user', text: msg }]);
    setLoading(true);

    try {
      const res = await fetch(`${API}/chatbot/message`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();
      if (data.success && data.response) {
        setMessages(m => [...m, { type:'bot', text: data.response.answer, quickReplies: data.response.quickReplies || [] }]);
        if (!open) setUnread(u => u + 1);
      }
    } catch(err) {
      setMessages(m => [...m, { type:'bot', text:'Sorry, I am having trouble connecting. Please try again later.' }]);
    } finally { setLoading(false); }
  };

  const renderText = (text) => {
    // Simple markdown: **bold**
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((p, i) => i % 2 === 1 ? <strong key={i}>{p}</strong> : p);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position:'fixed', bottom:'1.5rem', right:'1.5rem', zIndex:9999,
          width:60, height:60, borderRadius:'50%', border:'none', cursor:'pointer',
          background:'linear-gradient(135deg, #2563eb, #7c3aed)',
          boxShadow:'0 4px 20px rgba(37,99,235,0.4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'transform 0.2s',
          transform: open ? 'scale(0.9)' : 'scale(1)'
        }}
      >
        {open ? <X size={24} color="white" /> : <MessageCircle size={24} color="white" />}
        {unread > 0 && !open && (
          <div style={{ position:'absolute', top:-4, right:-4, width:20, height:20, borderRadius:'50%', background:'#ef4444', color:'white', fontSize:'0.7rem', fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center' }}>
            {unread}
          </div>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position:'fixed', bottom:'5.5rem', right:'1.5rem', zIndex:9998,
          width:360, maxWidth:'calc(100vw - 2rem)',
          height:520, maxHeight:'calc(100vh - 8rem)',
          borderRadius:'20px',
          boxShadow:'0 20px 60px rgba(0,0,0,0.2)',
          display:'flex', flexDirection:'column',
          overflow:'hidden',
          animation:'slideUp 0.3s ease'
        }}>
          {/* Header */}
          <div style={{ background:'linear-gradient(135deg, #2563eb, #7c3aed)', padding:'1rem 1.25rem', display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div style={{ width:40, height:40, borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Bot size={22} color="white" />
            </div>
            <div>
              <div style={{ color:'white', fontWeight:800, fontSize:'0.95rem' }}>Cura</div>
              <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.78rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e' }} /> Online · TeleCura Assistant
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ marginLeft:'auto', background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'8px', color:'white', padding:'0.35rem', cursor:'pointer', display:'flex' }}>
              <ChevronDown size={18} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:'1rem', background:'#f8fafc', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:'flex', flexDirection:'column', alignItems: m.type==='user' ? 'flex-end' : 'flex-start' }}>
                {m.type==='bot' && (
                  <div style={{ width:26, height:26, borderRadius:'50%', background:'linear-gradient(135deg, #2563eb, #7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'0.3rem' }}>
                    <Bot size={14} color="white" />
                  </div>
                )}
                <div style={{
                  padding:'0.625rem 1rem', borderRadius: m.type==='user' ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
                  background: m.type==='user' ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : 'white',
                  color: m.type==='user' ? 'white' : '#1e293b',
                  fontSize:'0.875rem', lineHeight:1.55, maxWidth:'88%',
                  boxShadow:'0 1px 3px rgba(0,0,0,0.08)',
                  whiteSpace:'pre-wrap'
                }}>
                  {renderText(m.text)}
                </div>
                {m.type==='bot' && m.quickReplies && m.quickReplies.length > 0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem', marginTop:'0.5rem', maxWidth:'95%' }}>
                    {m.quickReplies.map((qr, j) => (
                      <button key={j} onClick={() => sendMessage(qr)} style={{ padding:'0.35rem 0.75rem', background:'white', border:'1.5px solid #2563eb', borderRadius:'20px', color:'#2563eb', cursor:'pointer', fontSize:'0.78rem', fontWeight:600, transition:'all 0.15s' }}>
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem' }}>
                <div style={{ width:26, height:26, borderRadius:'50%', background:'linear-gradient(135deg, #2563eb, #7c3aed)', display:'flex', alignItems:'center', justifyContent:'center' }}><Bot size={14} color="white" /></div>
                <div style={{ padding:'0.6rem 1rem', background:'white', borderRadius:'4px 16px 16px 16px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
                  <div style={{ display:'flex', gap:'4px', alignItems:'center' }}>
                    {[0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:'50%', background:'#94a3b8', animation:`bounce 1.2s ${i*0.2}s infinite` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding:'0.875rem 1rem', background:'white', borderTop:'1px solid #e2e8f0' }}>
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} style={{ display:'flex', gap:'0.5rem' }}>
              <input
                value={input} onChange={e => setInput(e.target.value)}
                placeholder="Ask Cura anything..."
                style={{ flex:1, padding:'0.6rem 1rem', border:'1.5px solid #e2e8f0', borderRadius:'12px', fontSize:'0.875rem', outline:'none' }}
              />
              <button type="submit" disabled={loading || !input.trim()} style={{ width:40, height:40, borderRadius:'12px', background: (loading || !input.trim()) ? '#f1f5f9' : 'linear-gradient(135deg, #2563eb, #7c3aed)', border:'none', cursor: (loading || !input.trim()) ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Send size={17} color={loading || !input.trim() ? '#94a3b8' : 'white'} />
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); } 40% { transform:translateY(-6px); } }
      `}</style>
    </>
  );
}
