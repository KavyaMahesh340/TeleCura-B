import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Video, Calendar, ExternalLink } from 'lucide-react';

export default function VideoConsult() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments').then(d => {
      const video = (d.appointments || []).filter(a => a.type === 'VIDEO' && a.status === 'CONFIRMED');
      setAppointments(video);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const joinMeet = (appt) => {
    const link = appt.meetLink || 'https://meet.google.com/new';
    window.open(link, '_blank');
  };

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Video Consultation</h1>
        <p>Connect with your doctors instantly via Google Meet</p>
      </div>

      {/* GMeet Info Banner */}
      <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(27,46,75,0.6))', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 16, padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
        <div style={{ width: 60, height: 60, borderRadius: 16, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Video size={28} color="#818cf8" />
        </div>
        <div>
          <h4 style={{ color: 'white', marginBottom: '0.3rem' }}>Powered by Google Meet</h4>
          <p style={{ color: 'var(--gray-400)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            All TeleCura video consultations use <strong style={{ color: '#818cf8' }}>Google Meet</strong> for secure, high-quality calls.
            Click <strong style={{ color: '#D4AF37' }}>Join Meeting</strong> to open Google Meet directly — no app download needed.
          </p>
        </div>
      </div>

      {/* How it works */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { step: '1', label: 'Book Video Appointment', desc: 'Select Video Call when booking', icon: '📅' },
          { step: '2', label: 'Wait for Confirmation', desc: 'Doctor confirms your slot', icon: '✅' },
          { step: '3', label: 'Join Google Meet', desc: 'Click the Join button below', icon: '📹' },
        ].map((s, i) => (
          <div key={i} style={{ padding: '1rem', background: 'rgba(27,46,75,0.4)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{s.icon}</div>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(212,175,55,0.2)', border: '1px solid rgba(212,175,55,0.4)', color: '#D4AF37', fontWeight: 800, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.5rem' }}>{s.step}</div>
            <div style={{ color: 'white', fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.25rem' }}>{s.label}</div>
            <div style={{ color: 'var(--gray-500)', fontSize: '0.78rem' }}>{s.desc}</div>
          </div>
        ))}
      </div>

      <h3 style={{ color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Video size={18} color="#818cf8" /> Your Upcoming Video Consultations
      </h3>

      {appointments.length === 0 ? (
        <div className="empty-state">
          <Video size={56} style={{ margin: '0 auto', opacity: 0.3 }} />
          <p style={{ marginTop: '1rem', fontSize: '1rem' }}>No video consultations scheduled</p>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.88rem', marginTop: '0.4rem' }}>Book an appointment with "Video Call" selected to see it here</p>
          <Link to="/appointments/book" className="btn btn-primary btn-sm" style={{ marginTop: '1.25rem' }}>Book Video Consultation</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {appointments.map((appt, i) => {
            const apptDate = new Date(appt.date);
            const today = new Date();
            const isToday = apptDate.toDateString() === today.toDateString();
            return (
              <div key={i} className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>

                {/* Avatar */}
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#1B2E4B,#243a5e)', border: '2px solid rgba(99,102,241,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0 }}>
                  {appt.doctor?.user?.name?.charAt(0)}
                </div>

                <div style={{ flex: 1 }}>
                  <h5 style={{ color: 'white', marginBottom: '0.25rem' }}>{appt.doctor?.user?.name}</h5>
                  <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={12} /> {appt.date}</span>
                    <span>at {appt.time}</span>
                  </div>
                  {appt.hospital?.name && (
                    <div style={{ color: 'var(--gray-500)', fontSize: '0.8rem', marginTop: '0.15rem' }}>{appt.hospital.name}</div>
                  )}
                  {appt.meetLink && (
                    <div style={{ marginTop: '0.4rem', color: '#818cf8', fontSize: '0.78rem', fontFamily: 'monospace', background: 'rgba(99,102,241,0.06)', padding: '0.2rem 0.5rem', borderRadius: 6, display: 'inline-block' }}>
                      🔗 {appt.meetLink}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => joinMeet(appt)}
                  disabled={false}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.45rem',
                    padding: '0.65rem 1.25rem', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
                    background: isToday
                      ? 'linear-gradient(135deg, #4f46e5, #7c3aed)'
                      : 'rgba(99,102,241,0.15)',
                    color: isToday ? 'white' : '#818cf8',
                    border: isToday ? 'none' : '1px solid rgba(99,102,241,0.3)',
                    boxShadow: isToday ? '0 4px 18px rgba(79,70,229,0.35)' : 'none',
                    transition: 'all 0.2s',
                    flexShrink: 0
                  }}>
                  <Video size={16} />
                  {isToday ? 'Join Now' : 'Join Meeting'}
                  <ExternalLink size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
