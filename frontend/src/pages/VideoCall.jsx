import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import SimplePeer from 'simple-peer';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageCircle, X, Monitor, Send } from 'lucide-react';

const SOCKET_URL = 'http://localhost:5000';

export default function VideoCall() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [audio, setAudio] = useState(true);
  const [video, setVideo] = useState(true);
  const [status, setStatus] = useState('Connecting…');
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState('');
  const [peerSocketId, setPeerSocketId] = useState(null);

  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const socketRef = useRef(null);
  const peerRef = useRef(null);

  const cleanUp = useCallback(() => {
    if (peerRef.current) { peerRef.current.destroy(); peerRef.current = null; }
    if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null; }
    if (localStream) localStream.getTracks().forEach(t => t.stop());
  }, [localStream]);

  useEffect(() => {
    let stream;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video:true, audio:true });
        setLocalStream(stream);
        if (localRef.current) localRef.current.srcObject = stream;

        const socket = io(SOCKET_URL);
        socketRef.current = socket;

        socket.on('connect', () => {
          socket.emit('join-room', { roomId, userName: user.name, role: user.role });
          setStatus('Waiting for other participant...');
        });

        socket.on('user-joined', ({ socketId }) => {
          setPeerSocketId(socketId);
          setStatus('Starting video call...');
          const peer = new SimplePeer({ initiator:true, trickle:false, stream });
          peerRef.current = peer;
          peer.on('signal', offer => socket.emit('offer', { roomId, offer, targetId: socketId }));
          peer.on('stream', remStream => { setRemoteStream(remStream); if(remoteRef.current) remoteRef.current.srcObject = remStream; setStatus('Connected'); });
        });

        socket.on('offer', ({ offer, from }) => {
          setPeerSocketId(from);
          const peer = new SimplePeer({ initiator:false, trickle:false, stream });
          peerRef.current = peer;
          peer.signal(offer);
          peer.on('signal', answer => socket.emit('answer', { roomId, answer, targetId: from }));
          peer.on('stream', remStream => { setRemoteStream(remStream); if(remoteRef.current) remoteRef.current.srcObject = remStream; setStatus('Connected'); });
        });

        socket.on('answer', ({ answer }) => { if(peerRef.current) peerRef.current.signal(answer); });
        socket.on('user-left', () => { setRemoteStream(null); setStatus('Participant left the call'); });
        socket.on('chat-message', ({ message, userName, timestamp }) => setMessages(m => [...m, { message, userName, timestamp, incoming:true }]));

      } catch(err) {
        setStatus('Camera/microphone access denied. Please allow permissions.');
      }
    })();
    return () => { if(stream) stream.getTracks().forEach(t => t.stop()); };
  }, [roomId]);

  const toggleAudio = () => {
    if (localStream) { localStream.getAudioTracks().forEach(t => t.enabled = !audio); setAudio(!audio); }
  };
  const toggleVideo = () => {
    if (localStream) { localStream.getVideoTracks().forEach(t => t.enabled = !video); setVideo(!video); }
  };
  const sendMessage = (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    socketRef.current?.emit('chat-message', { roomId, message: msgInput, userName: user.name });
    setMessages(m => [...m, { message: msgInput, userName: 'You', timestamp: new Date().toISOString(), incoming: false }]);
    setMsgInput('');
  };
  const endCall = () => { cleanUp(); navigate('/appointments'); };

  return (
    <div style={{ height:'100vh', background:'#0f172a', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      {/* Status bar */}
      <div style={{ padding:'0.75rem 1.5rem', background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background: status==='Connected' ? '#22c55e' : '#f59e0b' }} />
          <span style={{ color:'white', fontSize:'0.875rem', fontWeight:600 }}>{status}</span>
        </div>
        <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.8rem' }}>Room: {roomId}</div>
      </div>

      {/* Video grid */}
      <div style={{ flex:1, display:'grid', gridTemplateColumns: remoteStream ? '1fr 1fr' : '1fr', gap:'1rem', padding:'1rem', position:'relative' }}>
        {/* Remote video */}
        {remoteStream && (
          <div style={{ position:'relative', borderRadius:'16px', overflow:'hidden', background:'#1e293b' }}>
            <video ref={remoteRef} autoPlay playsInline style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
            <div style={{ position:'absolute', bottom:'0.75rem', left:'0.75rem', background:'rgba(0,0,0,0.6)', color:'white', padding:'0.25rem 0.75rem', borderRadius:'20px', fontSize:'0.8rem' }}>Doctor</div>
          </div>
        )}
        {/* Local video */}
        <div style={{ position:'relative', borderRadius:'16px', overflow:'hidden', background:'#1e293b' }}>
          <video ref={localRef} autoPlay muted playsInline style={{ width:'100%', height:'100%', objectFit:'cover', display:'block', transform:'scaleX(-1)' }} />
          <div style={{ position:'absolute', bottom:'0.75rem', left:'0.75rem', background:'rgba(0,0,0,0.6)', color:'white', padding:'0.25rem 0.75rem', borderRadius:'20px', fontSize:'0.8rem' }}>You</div>
          {!video && <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'#1e293b' }}><VideoOff size={48} color="#64748b" /></div>}
        </div>
      </div>

      {/* Controls */}
      <div style={{ padding:'1.25rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'1rem', background:'rgba(0,0,0,0.3)' }}>
        <button onClick={toggleAudio} style={{ width:52, height:52, borderRadius:'50%', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', background: audio ? 'rgba(255,255,255,0.15)' : '#ef4444', transition:'all 0.2s' }}>
          {audio ? <Mic size={20} color="white" /> : <MicOff size={20} color="white" />}
        </button>
        <button onClick={toggleVideo} style={{ width:52, height:52, borderRadius:'50%', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', background: video ? 'rgba(255,255,255,0.15)' : '#ef4444', transition:'all 0.2s' }}>
          {video ? <Video size={20} color="white" /> : <VideoOff size={20} color="white" />}
        </button>
        <button onClick={endCall} style={{ width:64, height:64, borderRadius:'50%', background:'#ef4444', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <PhoneOff size={24} color="white" />
        </button>
        <button onClick={() => setShowChat(!showChat)} style={{ width:52, height:52, borderRadius:'50%', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', background: showChat ? '#2563eb' : 'rgba(255,255,255,0.15)' }}>
          <MessageCircle size={20} color="white" />
        </button>
      </div>

      {/* Chat sidebar */}
      {showChat && (
        <div style={{ position:'fixed', top:0, right:0, width:320, height:'100%', background:'#1e293b', display:'flex', flexDirection:'column', zIndex:100 }}>
          <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ color:'white', fontWeight:700 }}>In-Call Chat</span>
            <button onClick={() => setShowChat(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8' }}><X size={18} /></button>
          </div>
          <div style={{ flex:1, overflowY:'auto', padding:'1rem', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:'flex', flexDirection:'column', alignItems: m.incoming ? 'flex-start' : 'flex-end' }}>
                <div style={{ fontSize:'0.72rem', color:'#64748b', marginBottom:'0.2rem' }}>{m.userName}</div>
                <div style={{ padding:'0.5rem 0.875rem', borderRadius:'12px', background: m.incoming ? 'rgba(255,255,255,0.1)' : '#2563eb', color:'white', maxWidth:'85%', fontSize:'0.875rem', lineHeight:1.4 }}>{m.message}</div>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} style={{ padding:'1rem', borderTop:'1px solid rgba(255,255,255,0.1)', display:'flex', gap:'0.75rem' }}>
            <input value={msgInput} onChange={e => setMsgInput(e.target.value)} placeholder="Type a message..." style={{ flex:1, padding:'0.6rem 0.875rem', background:'rgba(255,255,255,0.1)', border:'none', borderRadius:'8px', color:'white', fontSize:'0.875rem' }} />
            <button type="submit" style={{ width:36, height:36, borderRadius:'8px', background:'#2563eb', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><Send size={16} color="white" /></button>
          </form>
        </div>
      )}
    </div>
  );
}
