import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import {
  Calendar, Stethoscope, FlaskConical, ShoppingBag, Video, Syringe,
  Building2, ArrowRight, Clock, CheckCircle, Bell, TrendingUp,
  Heart, Activity, Pill, Star, Zap
} from 'lucide-react';

const quickActions = [
  {
    to: '/appointments/book', icon: <Calendar size={24} />, title: 'Book Appointment', desc: 'Schedule with a specialist',
    grad: 'linear-gradient(135deg,#2563eb,#1e3a8a)', glow: 'rgba(37,99,235,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(124, 84, 243, 0.66) 0%,rgba(30,58,138,0.35) 100%)',
    darkBorder: 'rgba(96,165,250,0.35)', accent: '#60a5fa'
  },
  {
    to: '/diagnostics', icon: <FlaskConical size={24} />, title: 'Lab Tests', desc: 'Book diagnostics & scans',
    grad: 'linear-gradient(135deg,#7c3aed,#4f46e5)', glow: 'rgba(124,58,237,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(124,58,237,0.22) 0%,rgba(79,70,229,0.35) 100%)',
    darkBorder: 'rgba(167,139,250,0.35)', accent: '#a78bfa'
  },
  {
    to: '/pharmacy', icon: <Pill size={24} />, title: 'Order Medicine', desc: 'Get medicines delivered',
    grad: 'linear-gradient(135deg,#16a34a,#059669)', glow: 'rgba(22,163,74,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(22,163,74,0.22) 0%,rgba(5,150,105,0.35) 100%)',
    darkBorder: 'rgba(74,222,128,0.35)', accent: '#4ade80'
  },
  {
    to: '/video-consult', icon: <Video size={24} />, title: 'Video Consult', desc: 'See a doctor instantly',
    grad: 'linear-gradient(135deg,#0891b2,#0e7490)', glow: 'rgba(8,145,178,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(8,145,178,0.22) 0%,rgba(14,116,144,0.35) 100%)',
    darkBorder: 'rgba(34,211,238,0.35)', accent: '#22d3ee'
  },
  {
    to: '/vaccinations', icon: <Syringe size={24} />, title: 'Vaccinations', desc: 'Track child immunizations',
    grad: 'linear-gradient(135deg,#dc2626,#b91c1c)', glow: 'rgba(220,38,38,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(220,38,38,0.22) 0%,rgba(185,28,28,0.35) 100%)',
    darkBorder: 'rgba(252,165,165,0.35)', accent: '#fca5a5'
  },
  {
    to: '/hospitals', icon: <Building2 size={24} />, title: 'Hospitals', desc: 'Find nearby hospitals',
    grad: 'linear-gradient(135deg,#d97706,#b45309)', glow: 'rgba(217,119,6,0.35)',
    darkBg: 'linear-gradient(135deg,rgba(217,119,6,0.22) 0%,rgba(180,83,9,0.35) 100%)',
    darkBorder: 'rgba(251,191,36,0.35)', accent: '#fbbf24'
  },
];

const healthTips = [
  'Drink at least 8 glasses of water daily',
  'Get 7–8 hours of quality sleep every night',
  'Walk 10,000 steps or exercise 30 min daily',
  'Eat a rainbow — colourful fruits & vegetables',
];

function getStatusBadgeClass(status) {
  const map = { CONFIRMED: 'badge-confirmed', PENDING: 'badge-pending', CANCELLED: 'badge-cancelled', COMPLETED: 'badge-info' };
  return `badge ${map[status] || 'badge-blue'}`;
}

// Animated counter hook
function useCounter(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target || isNaN(target)) return;
    const n = parseFloat(String(target).replace('%', ''));
    const step = n / (duration / 16);
    let cur = 0;
    const t = setInterval(() => {
      cur = Math.min(cur + step, n);
      setVal(Math.round(cur));
      if (cur >= n) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [target, duration]);
  return val;
}

function StatCard({ icon, label, value, color, bg, suffix = '' }) {
  const animated = useCounter(parseFloat(String(value)) || 0);
  return (
    <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 32px ${bg}66`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
      {/* Glow orb */}
      <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: bg, opacity: 0.18, filter: 'blur(18px)', pointerEvents: 'none' }} />
      <div className="stat-icon" style={{ background: bg, color }}>{icon}</div>
      <div>
        <div className="stat-value">{isNaN(parseFloat(value)) ? value : `${animated}${suffix}`}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    Promise.all([api.get('/appointments'), api.get('/notifications')]).then(([apptData, notifData]) => {
      setAppointments((apptData.appointments || []).slice(0, 3));
      setNotifications((notifData.notifications || []).filter(n => !n.read).slice(0, 4));
    }).catch(() => { }).finally(() => setLoading(false));
  }, []);

  // Rotate health tip
  useEffect(() => {
    const t = setInterval(() => setTipIdx(i => (i + 1) % healthTips.length), 4000);
    return () => clearInterval(t);
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'; // greetings stay in English as they're time-based
  const greetEmoji = hour < 12 ? '🌅' : hour < 17 ? '☀️' : '🌙';

  const stats = [
    { label: 'Total Appointments', value: appointments.length + 5, icon: <Calendar size={20} />, color: '#2563eb', bg: '#dbeafe' },
    { label: 'Completed Visits', value: 3, icon: <CheckCircle size={20} />, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Health Score', value: '92%', icon: <TrendingUp size={20} />, color: '#7c3aed', bg: '#ede9fe' },
    { label: 'Notifications', value: notifications.length, icon: <Bell size={20} />, color: '#d97706', bg: '#fef3c7' },
  ];

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content" style={{ animation: 'fadeIn 0.4s ease' }}>

      {/* ===== Hero Welcome Banner ===== */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #0891b2 100%)',
        borderRadius: 24, padding: '2rem 2.5rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden',
        boxShadow: '0 16px 48px rgba(37,99,235,0.28)'
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -60, right: 80, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'absolute', top: 20, right: 160, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              border: '2px solid rgba(255,255,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, color: 'white', fontSize: '1.5rem',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
            }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginBottom: '0.2rem' }}>{greetEmoji} {greeting}</div>
              <h1 style={{ color: 'white', fontSize: '1.75rem', fontWeight: 900, lineHeight: 1.2, margin: 0 }}>
                {user?.name?.split(' ')[0]}!
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85rem', margin: '0.3rem 0 0' }}>
                Your health, your way. Everything in one place.
              </p>
            </div>
          </div>

          {/* Live Health Tip Rotator */}
          <div style={{
            background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 16, padding: '1rem 1.25rem',
            maxWidth: 280, flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Heart size={14} color="#f0c040" fill="#f0c040" />
              <span style={{ color: '#f0c040', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('dash.dailyTip')}</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', lineHeight: 1.5, margin: 0, animation: 'fadeIn 0.5s ease' }} key={tipIdx}>
              {healthTips[tipIdx]}
            </p>
          </div>
        </div>
      </div>

      {/* ===== Stats Row ===== */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        {stats.map((s, i) => (
          <StatCard key={i} {...s} />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>

        {/* ===== Left: Quick Actions + Appointments ===== */}
        <div>

          {/* ===== Quick Actions — Highlighted Section ===== */}
          <div style={{
            background: 'linear-gradient(135deg, #eff6ff 0%, #f0f9ff 50%, #f5f3ff 100%)',
            border: '2px solid transparent',
            backgroundClip: 'padding-box',
            borderRadius: 24,
            padding: '1.5rem',
            marginBottom: '2rem',
            boxShadow: '0 0 0 2px rgba(99,102,241,0.18), 0 12px 40px rgba(37,99,235,0.1)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative glow blobs */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -30, left: -20, width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

            {/* Section Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 10,
                  background: 'linear-gradient(135deg,#6366f1,#2563eb)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(99,102,241,0.4)'
                }}>
                  <Zap size={16} color="white" fill="white" />
                </div>
                <h3 style={{ fontWeight: 900, fontSize: '1.05rem', color: '#1e3a8a', margin: 0 }}>{t('dash.quickActions')}</h3>
                <span style={{
                  background: 'linear-gradient(135deg,#6366f1,#2563eb)',
                  color: 'white', fontSize: '0.65rem', fontWeight: 800,
                  padding: '0.18rem 0.55rem', borderRadius: 100,
                  letterSpacing: '0.06em', textTransform: 'uppercase',
                  boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
                  animation: 'pulse 2s infinite'
                }}>Live</span>
              </div>
              <span style={{ fontSize: '0.78rem', color: '#6366f1', fontWeight: 600 }}>6 services</span>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-3">
              {quickActions.map((action, i) => (
                <Link key={i} to={action.to} style={{ textDecoration: 'none' }}>
                  <div
                    className="qa-card"
                    style={{
                      background: 'white',
                      border: `1.5px solid rgba(99,102,241,0.13)`,
                      borderRadius: 18,
                      padding: '1.4rem 1rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.28s cubic-bezier(0.34,1.56,0.64,1)',
                      boxShadow: '0 2px 10px rgba(37,99,235,0.07)',
                      position: 'relative', overflow: 'hidden',
                      animation: `fadeInUp 0.4s ease both`,
                      animationDelay: `${i * 0.06}s`
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-8px) scale(1.03)';
                      e.currentTarget.style.boxShadow = `0 20px 40px ${action.glow}`;
                      e.currentTarget.style.border = `1.5px solid ${action.accent || 'transparent'}`;
                      e.currentTarget.style.background = action.grad;
                      e.currentTarget.querySelectorAll('[data-title]').forEach(el => el.style.color = 'white');
                      e.currentTarget.querySelectorAll('[data-desc]').forEach(el => el.style.color = 'rgba(255,255,255,0.75)');
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = '';
                      e.currentTarget.style.boxShadow = '0 2px 10px rgba(37,99,235,0.07)';
                      e.currentTarget.style.border = '1.5px solid rgba(99,102,241,0.13)';
                      e.currentTarget.style.background = 'white';
                      e.currentTarget.querySelectorAll('[data-title]').forEach(el => el.style.color = '#1e3a8a');
                      e.currentTarget.querySelectorAll('[data-desc]').forEach(el => el.style.color = '#94a3b8');
                    }}
                  >
                    {/* Corner shine */}
                    <div style={{ position: 'absolute', top: 0, right: 0, width: 40, height: 40, background: 'linear-gradient(135deg, rgba(255,255,255,0.15), transparent)', borderRadius: '0 18px 0 40px', pointerEvents: 'none' }} />
                    {/* Bottom accent line */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: action.grad, opacity: 0.5, borderRadius: '0 0 18px 18px' }} />
                    <div style={{
                      width: 58, height: 58, borderRadius: 16,
                      background: action.grad,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 1rem', color: 'white',
                      boxShadow: `0 8px 20px ${action.glow}`,
                      transition: 'transform 0.28s'
                    }}>
                      {action.icon}
                    </div>
                    <h5 data-title style={{ color: '#1e3a8a', marginBottom: '0.3rem', fontSize: '0.88rem', fontWeight: 800, transition: 'color 0.2s' }}>{action.title}</h5>
                    <p data-desc style={{ fontSize: '0.74rem', color: '#94a3b8', transition: 'color 0.2s', lineHeight: 1.45, margin: 0 }}>{action.desc}</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Bottom strip */}
            <div style={{ marginTop: '1rem', paddingTop: '0.875rem', borderTop: '1px solid rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.78rem', color: '#6366f1', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Zap size={12} fill="#6366f1" color="#6366f1" /> Tap any card to get started
              </span>
              <Link to="/appointments/book" style={{ fontSize: '0.78rem', color: 'white', fontWeight: 700, background: 'linear-gradient(135deg,#6366f1,#2563eb)', padding: '0.35rem 0.9rem', borderRadius: 100, textDecoration: 'none', boxShadow: '0 3px 10px rgba(99,102,241,0.35)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                {t('dash.bookNow')} <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 800, fontSize: '1.05rem' }}>{t('dash.upcomingAppts')}</h3>
            <Link to="/appointments" style={{ color: '#2563eb', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {t('dash.viewAll')} <ArrowRight size={14} />
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Calendar size={40} />
              <p style={{ marginTop: '0.75rem' }}>{t('dash.noAppts')}</p>
              <Link to="/appointments/book" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>{t('dash.bookNow')}</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {appointments.map((appt, i) => (
                <div key={i} style={{
                  background: 'white', border: '1px solid #e2e8f0', borderRadius: 14,
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '1.1rem 1.25rem',
                  boxShadow: '0 2px 8px rgba(30,58,138,0.05)',
                  transition: 'all 0.2s'
                }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(30,58,138,0.05)'; e.currentTarget.style.transform = ''; }}>
                  {/* Avatar */}
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg,#1e3a8a,#2563eb)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, color: 'white', fontSize: '1.1rem',
                    boxShadow: '0 4px 12px rgba(37,99,235,0.25)'
                  }}>
                    {appt.doctor?.user?.name?.charAt(0) || 'D'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '0.92rem' }}>Dr. {appt.doctor?.user?.name}</div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                      <Clock size={11} /> {appt.date} at {appt.time}
                      <span style={{ color: '#cbd5e1' }}>•</span>
                      {appt.hospital?.name}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                    <span className={getStatusBadgeClass(appt.status)}>{appt.status}</span>
                    <span style={{ fontSize: '0.73rem', color: '#94a3b8', fontWeight: 600 }}>{appt.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ===== Right Sidebar ===== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Notifications Panel */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 20, padding: '1.25rem', boxShadow: '0 2px 8px rgba(30,58,138,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
                <Bell size={15} color="#d97706" /> {t('dash.notifications')}
                {notifications.length > 0 && (
                  <span style={{ width: 18, height: 18, background: '#ef4444', borderRadius: '50%', color: 'white', fontSize: '0.68rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {notifications.length}
                  </span>
                )}
              </h4>
              <Link to="/notifications" style={{ color: '#2563eb', fontSize: '0.78rem', fontWeight: 600 }}>{t('dash.viewAll')}</Link>
            </div>
            {notifications.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.83rem', textAlign: 'center', padding: '1rem 0' }}>✓ {t('dash.allCaughtUp')}</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {notifications.map((n, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: '0.75rem', padding: '0.75rem',
                    background: i === 0 ? '#eff6ff' : '#f8fafc',
                    borderRadius: 10, border: `1px solid ${i === 0 ? '#dbeafe' : '#f1f5f9'}`,
                    transition: 'all 0.15s', cursor: 'pointer'
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                    onMouseLeave={e => e.currentTarget.style.background = i === 0 ? '#eff6ff' : '#f8fafc'}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb', marginTop: '0.35rem', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '0.82rem' }}>{n.title}</div>
                      <div style={{ color: '#64748b', fontSize: '0.76rem', marginTop: '0.15rem', lineHeight: 1.5 }}>{n.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Health Score Widget */}
          <div style={{
            background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #7c3aed 100%)',
            borderRadius: 20, padding: '1.5rem', boxShadow: '0 8px 32px rgba(37,99,235,0.3)',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
            <h4 style={{ color: '#f0c040', fontSize: '0.88rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={15} /> {t('dash.healthOverview')}
            </h4>
            {[
              { label: 'Heart Rate', val: '72 bpm', width: '72%', color: '#f87171' },
              { label: 'Blood Pressure', val: '120/80', width: '80%', color: '#34d399' },
              { label: 'BMI', val: '22.4', width: '65%', color: '#60a5fa' },
              { label: 'Sleep', val: '7.5h', width: '75%', color: '#a78bfa' },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: i < 3 ? '0.9rem' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem' }}>{item.label}</span>
                  <span style={{ color: 'white', fontWeight: 700, fontSize: '0.78rem' }}>{item.val}</span>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,0.12)', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: item.width, background: item.color, borderRadius: 10, transition: 'width 1.2s ease', boxShadow: `0 0 8px ${item.color}88` }} />
                </div>
              </div>
            ))}
          </div>

          {/* My Records */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 20, padding: '1.25rem', boxShadow: '0 2px 8px rgba(30,58,138,0.05)' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.875rem' }}>{t('dash.myRecords')}</h4>
            {[
              { to: '/appointments', icon: <Calendar size={15} color="#2563eb" />, label: 'My Appointments' },
              { to: '/diagnostics', icon: <FlaskConical size={15} color="#7c3aed" />, label: 'Lab Results' },
              { to: '/pharmacy/orders', icon: <ShoppingBag size={15} color="#16a34a" />, label: 'Medicine Orders' },
              { to: '/profile', icon: <Stethoscope size={15} color="#0891b2" />, label: 'Health Profile' },
            ].map((item, i) => (
              <Link key={i} to={item.to} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.65rem 0.75rem', borderRadius: 10, textDecoration: 'none',
                marginBottom: i < 3 ? '0.25rem' : 0, transition: 'all 0.15s'
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475569', fontSize: '0.84rem', fontWeight: 500 }}>
                  {item.icon} {item.label}
                </span>
                <ArrowRight size={14} color="#94a3b8" />
              </Link>
            ))}
          </div>

          {/* Doctors Quick Link */}
          <Link to="/appointments/book" style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
              border: '1px solid #bbf7d0', borderRadius: 20, padding: '1.25rem',
              display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(22,163,74,0.1)'
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(22,163,74,0.18)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(22,163,74,0.1)'; }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#16a34a,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(22,163,74,0.3)' }}>
                <Stethoscope size={22} color="white" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: '#15803d', fontSize: '0.88rem' }}>{t('dash.findDoctor')}</div>
                <div style={{ color: '#4ade80', fontSize: '0.76rem' }}>50+ specialists available</div>
              </div>
              <ArrowRight size={16} color="#16a34a" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
