import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { Calendar, Clock, Building2, X, Video, MessageCircle, AlertTriangle, CheckCircle, ExternalLink, FileText, ChevronDown, ChevronUp } from 'lucide-react';

function parsePrescription(notes) {
  if (!notes) return null;
  try {
    if (notes.includes('PRESCRIPTION:')) {
      const raw = notes.split('PRESCRIPTION:').pop();
      return JSON.parse(raw);
    }
  } catch {}
  return null;
}

function StatusBadge({ status }) {
  const map = {
    CONFIRMED: { class: 'badge-confirmed', label: 'Confirmed' },
    PENDING:   { class: 'badge-pending',   label: 'Pending' },
    CANCELLED: { class: 'badge-cancelled', label: 'Cancelled' },
    COMPLETED: { class: 'badge-info',      label: 'Completed' },
  };
  const s = map[status] || { class: 'badge-gold', label: status };
  return <span className={`badge ${s.class}`}>{s.label}</span>;
}

function getRefundInfo(date, time) {
  try {
    const apptDateTime = new Date(`${date}T${time}:00`);
    const diffMinutes = (apptDateTime - new Date()) / 60000;
    if (diffMinutes > 60)  return { pct: 100, label: 'Full Refund',  color: '#10b981', icon: '✅' };
    if (diffMinutes >= 30) return { pct: 80,  label: '80% Refund',   color: '#f59e0b', icon: '🔶' };
    if (diffMinutes > 0)   return { pct: 50,  label: '50% Refund',   color: '#ef4444', icon: '⚠️' };
    return { pct: 0, label: 'No Refund', color: '#6b7280', icon: '❌' };
  } catch { return { pct: 100, label: 'Full Refund', color: '#10b981', icon: '✅' }; }
}

export default function Appointments() {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling]     = useState(false);
  const [cancelResult, setCancelResult] = useState(null);
  const [expandedRx, setExpandedRx] = useState({});
  const navigate = useNavigate();

  const toggleRx = (id) => setExpandedRx(p => ({ ...p, [id]: !p[id] }));

  const load = () => {
    setLoading(true);
    api.get('/appointments')
      .then(d => setAppointments(d.appointments || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCancelModal = (appt) => { setCancelTarget(appt); setCancelResult(null); };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const result = await api.put(`/appointments/${cancelTarget.id}/cancel`);
      setCancelResult(result);
      load();
    } catch (e) { alert(e.message); }
    finally { setCancelling(false); }
  };

  const openGMeet = (meetLink) => window.open(meetLink || 'https://meet.google.com/new', '_blank');

  const openWhatsApp = (phone, name) => {
    if (!phone) return;
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    window.open(`https://wa.me/91${cleaned}?text=${encodeURIComponent(`Hello ${name}, I have a query regarding my appointment.`)}`, '_blank');
  };

  const filtered = activeTab === 'all'
    ? appointments
    : appointments.filter(a => a.status.toLowerCase() === activeTab);

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>{t('appt.title')}</h1>
          <p>{t('dash.manageVisits')}</p>
        </div>
        <Link to="/appointments/book" className="btn btn-primary">{t('dash.bookNew')}</Link>
      </div>

      <div className="tabs" style={{ maxWidth: 560, marginBottom: '1.5rem' }}>
        {['all', 'confirmed', 'pending', 'cancelled', 'completed'].map(tab => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>{tab}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Calendar size={48} />
          <p style={{ marginTop: '1rem' }}>{t('appt.noUpcoming')}</p>
          <Link to="/appointments/book" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>{t('appt.book')}</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((a, i) => {
            const refund = getRefundInfo(a.date, a.time);
            const prescription = parsePrescription(a.notes);
            const rxOpen = expandedRx[a.id];

            return (
              <div key={i} className="card" style={{ transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>

                {/* Main Row */}
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  {/* Avatar */}
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#1B2E4B,#243a5e)', border: '2px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#D4AF37', fontSize: '1.1rem', flexShrink: 0 }}>
                    {a.doctor?.user?.name?.charAt(0)}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                      <h4 style={{ color: 'white' }}>{a.doctor?.user?.name}</h4>
                      <StatusBadge status={a.status} />
                      {a.type === 'VIDEO' && <span className="badge badge-info">📹 Video</span>}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.83rem' }}><Calendar size={13} /> {a.date}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.83rem' }}><Clock size={13} /> {a.time}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.83rem' }}><Building2 size={13} /> {a.hospital?.name}</span>
                    </div>

                    {a.reason && <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem', marginBottom: '0.5rem' }}>Reason: {a.reason}</p>}

                    {/* Actions */}
                    {a.status === 'CONFIRMED' && (
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                        {a.type === 'VIDEO' && (
                          <button onClick={() => openGMeet(a.meetLink)} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.4rem 0.85rem', borderRadius: 8, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.35)', color: '#818cf8', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.28)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(99,102,241,0.15)'}>
                            <Video size={13} /> Join on Google Meet <ExternalLink size={11} />
                          </button>
                        )}
                        {a.hospital?.phone && (
                          <button onClick={() => openWhatsApp(a.hospital.phone, a.hospital.name)} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.4rem 0.85rem', borderRadius: 8, background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)', color: '#25D366', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,211,102,0.22)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,211,102,0.12)'}>
                            <MessageCircle size={13} /> WhatsApp
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {a.status === 'CONFIRMED' && (
                    <button onClick={() => openCancelModal(a)} className="btn btn-danger btn-sm" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <X size={13} /> {t('appt.cancel')}
                    </button>
                  )}
                </div>

                {/* Digital Prescription Card */}
                {prescription && (
                  <div style={{ marginTop: '0.875rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.875rem' }}>
                    <button onClick={() => toggleRx(a.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', padding: '0.4rem 0.875rem', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem' }}>
                      <FileText size={13} /> 📋 Digital Prescription · {prescription.diagnosis}
                      {rxOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>

                    {rxOpen && (
                      <div style={{ marginTop: '0.75rem', padding: '1rem', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.12)', borderRadius: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>Prescribed by {prescription.doctorName}</span>
                          <span style={{ color: 'var(--gray-400)', fontSize: '0.78rem' }}>{new Date(prescription.issuedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div style={{ color: '#10b981', fontWeight: 700, fontSize: '0.83rem', marginBottom: '0.75rem' }}>Diagnosis: {prescription.diagnosis}</div>

                        {/* Medicines Table */}
                        <div style={{ background: 'rgba(10,22,40,0.4)', borderRadius: 8, overflow: 'hidden', marginBottom: '0.75rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '0.4rem 0.75rem', background: 'rgba(255,255,255,0.05)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <span>Medicine</span><span>Dosage</span><span>Frequency</span><span>Duration</span>
                          </div>
                          {prescription.medicines?.map((m, mi) => (
                            <div key={mi} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '0.5rem 0.75rem', borderTop: mi > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none', fontSize: '0.82rem', color: 'var(--gray-300)' }}>
                              <span style={{ fontWeight: 600, color: 'white' }}>{m.name}</span>
                              <span>{m.dosage || '—'}</span>
                              <span>{m.frequency || '—'}</span>
                              <span>{m.duration || '—'}</span>
                            </div>
                          ))}
                        </div>

                        {prescription.instructions && (
                          <div style={{ color: 'var(--gray-400)', fontSize: '0.8rem', marginBottom: '0.3rem' }}>📌 {prescription.instructions}</div>
                        )}
                        {prescription.followUpDate && (
                          <div style={{ color: '#f59e0b', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            🗓 Follow-up on {prescription.followUpDate}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal */}
      {cancelTarget && !cancelResult && (
        <div className="modal-overlay" onClick={() => !cancelling && setCancelTarget(null)}>
          <div className="modal-box" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={18} color="#f59e0b" /> {t('appt.cancelConfirm')}</h3>
              <button className="modal-close" onClick={() => setCancelTarget(null)}>✕</button>
            </div>
            {(() => {
              const refund = getRefundInfo(cancelTarget.date, cancelTarget.time);
              const fee = cancelTarget.doctor?.fee || 0;
              const refundAmt = Math.round((fee * refund.pct) / 100);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ padding: '0.875rem', background: 'rgba(10,22,40,0.5)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontWeight: 700, color: 'white' }}>{cancelTarget.doctor?.user?.name}</div>
                    <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{cancelTarget.date} at {cancelTarget.time}</div>
                    <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>{cancelTarget.hospital?.name}</div>
                  </div>
                  <div style={{ padding: '1.1rem', background: `rgba(${refund.color === '#10b981' ? '16,185,129' : refund.color === '#f59e0b' ? '245,158,11' : '239,68,68'},0.08)`, border: `1px solid ${refund.color}33`, borderRadius: 12 }}>
                    <div style={{ fontWeight: 700, color: refund.color, fontSize: '1rem', marginBottom: '0.5rem' }}>{refund.icon} {refund.label}</div>
                    {fee > 0 && <div style={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>Refund Amount: ₹{refundAmt} <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: '0.82rem' }}>of ₹{fee}</span></div>}
                    <div style={{ color: 'var(--gray-400)', fontSize: '0.8rem', marginTop: '0.5rem' }}>Processed within 3-5 business days.</div>
                  </div>
                  <div style={{ padding: '0.75rem', background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.12)', borderRadius: 10, fontSize: '0.8rem' }}>
                    <div style={{ color: '#D4AF37', fontWeight: 700, marginBottom: '0.4rem' }}>Cancellation Policy:</div>
                    {[{ time: '> 1 hour before', pct: '100%', col: '#10b981' }, { time: '30 – 60 min before', pct: '80%', col: '#f59e0b' }, { time: '< 30 min before', pct: '50%', col: '#ef4444' }].map((p, j) => (
                      <div key={j} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0', color: 'var(--gray-400)' }}>
                        <span>{p.time}</span><span style={{ color: p.col, fontWeight: 700 }}>{p.pct} refund</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => setCancelTarget(null)} style={{ flex: 1, padding: '0.75rem', borderRadius: 10, background: 'rgba(27,46,75,0.6)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--gray-300)', fontWeight: 600, cursor: 'pointer' }}>{t('appt.keepAppt')}</button>
                    <button onClick={confirmCancel} disabled={cancelling} style={{ flex: 1, padding: '0.75rem', borderRadius: 10, background: cancelling ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#ef4444', fontWeight: 700, cursor: cancelling ? 'not-allowed' : 'pointer' }}>
                      {cancelling ? t('appt.cancelling') : t('appt.confirmCancel')}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Cancel Success Modal */}
      {cancelResult && (
        <div className="modal-overlay" onClick={() => setCancelResult(null)}>
          <div className="modal-box" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <CheckCircle size={52} color="#10b981" style={{ margin: '0 auto 1rem' }} />
              <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>{t('appt.apptCancelled')}</h4>
              {cancelResult.refund && (
                <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10 }}>
                  <div style={{ color: '#10b981', fontWeight: 700 }}>{cancelResult.refund.label}</div>
                  <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Processed in 3-5 business days.</div>
                </div>
              )}
              <button onClick={() => setCancelResult(null)} className="btn btn-primary btn-sm" style={{ marginTop: '1.25rem' }}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
