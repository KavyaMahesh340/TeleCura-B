import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Calendar, Clock, User, Building2, Video, CheckCircle, CreditCard } from 'lucide-react';

function generateDates() {
  const dates = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export default function BookAppointment() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    doctorId: params.get('doctorId') || '',
    hospitalId: params.get('hospitalId') || '',
    date: generateDates()[1],
    time: '',
    type: 'IN_PERSON',
    reason: ''
  });

  useEffect(() => {
    Promise.all([api.get('/doctors'), api.get('/hospitals')]).then(([d, h]) => {
      setDoctors(d.doctors || []);
      setHospitals(h.hospitals || []);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (form.doctorId && form.date) {
      api.get(`/doctors/${form.doctorId}/slots?date=${form.date}`)
        .then(d => setSlots(d.slots || []))
        .catch(() => setSlots([]));
    }
  }, [form.doctorId, form.date]);

  // Auto-fill hospital when doctor is selected
  useEffect(() => {
    if (form.doctorId) {
      const doc = doctors.find(d => d.id === form.doctorId);
      if (doc) setForm(p => ({ ...p, hospitalId: doc.hospitalId }));
    }
  }, [form.doctorId, doctors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.time) return setError('Please select a time slot');
    setSubmitting(true);
    setError('');
    try {
      const result = await api.post('/appointments', form);
      setSuccess(true);
      const appointmentId = result.appointment?.id;
      const fee = selectedDoctor?.fee || 0;

      // Redirect to payment page after brief success display
      setTimeout(() => {
        navigate(`/payment?type=APPOINTMENT&ref=${appointmentId}&amount=${fee}`);
      }, 1800);
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  const dates = generateDates();
  const f = (field, val) => setForm(p => ({ ...p, [field]: val }));

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  const selectedDoctor = doctors.find(d => d.id === form.doctorId);

  if (success) return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', border: '2px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <CheckCircle size={40} color="#10b981" />
        </div>
        <h2 style={{ color: 'white', marginBottom: '0.75rem' }}>Appointment Booked!</h2>
        <p style={{ color: 'var(--gray-400)', marginBottom: '1rem' }}>Redirecting to payment page...</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#D4AF37', fontSize: '0.9rem' }}>
          <CreditCard size={16} />
          <span>Preparing GPay scanner for ₹{selectedDoctor?.fee || 0}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Book Appointment</h1>
        <p>Schedule a consultation with a specialist</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Select Doctor */}
          <div className="card">
            <h4 style={{ color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={16} color="#D4AF37" /> Select Doctor
            </h4>
            <div className="form-group">
              <label className="form-label">Doctor *</label>
              <select value={form.doctorId} onChange={e => f('doctorId', e.target.value)} className="form-select" required>
                <option value="">Choose a doctor</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.user?.name} — {d.specialty} ({d.hospital?.name})</option>
                ))}
              </select>
            </div>
            {selectedDoctor && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: 12 }}>
                <div style={{ fontWeight: 700, color: 'white' }}>{selectedDoctor.user?.name}</div>
                <div style={{ color: '#D4AF37', fontSize: '0.85rem' }}>{selectedDoctor.specialty} • ₹{selectedDoctor.fee} per visit</div>
                <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{selectedDoctor.hospital?.name}, {selectedDoctor.hospital?.city}</div>
              </div>
            )}
          </div>

          {/* Select Date */}
          <div className="card">
            <h4 style={{ color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={16} color="#D4AF37" /> Choose Date
            </h4>
            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
              {dates.map(date => {
                const d = new Date(date);
                const isSelected = form.date === date;
                const isToday = date === dates[0];
                return (
                  <button key={date} type="button" onClick={() => { f('date', date); f('time', ''); }} style={{
                    minWidth: '68px', padding: '0.75rem 0.5rem', borderRadius: 12, border: 'none', cursor: 'pointer',
                    background: isSelected ? 'linear-gradient(135deg,#D4AF37,#F0C040)' : 'rgba(27,46,75,0.6)',
                    color: isSelected ? '#0A1628' : 'var(--gray-400)',
                    border: isSelected ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.2s', textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 600 }}>{d.toLocaleDateString('en', { weekday: 'short' }).toUpperCase()}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0.2rem 0' }}>{d.getDate()}</div>
                    <div style={{ fontSize: '0.7rem' }}>{d.toLocaleDateString('en', { month: 'short' })}</div>
                    {isToday && <div style={{ fontSize: '0.6rem', color: isSelected ? '#0A1628' : '#D4AF37', fontWeight: 700 }}>TODAY</div>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots */}
          <div className="card">
            <h4 style={{ color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="#D4AF37" /> Available Slots
            </h4>
            {!form.doctorId ? (
              <p style={{ color: 'var(--gray-500)', fontSize: '0.88rem' }}>Select a doctor first to see available slots</p>
            ) : slots.length === 0 ? (
              <p style={{ color: 'var(--gray-500)', fontSize: '0.88rem' }}>No slots available for this date. Try another date.</p>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {slots.map(slot => (
                  <button key={slot} type="button" onClick={() => f('time', slot)} style={{
                    padding: '0.5rem 1.1rem', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600,
                    background: form.time === slot ? 'linear-gradient(135deg,#D4AF37,#F0C040)' : 'rgba(27,46,75,0.6)',
                    color: form.time === slot ? '#0A1628' : 'var(--gray-300)',
                    border: form.time === slot ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.2s'
                  }}>{slot}</button>
                ))}
              </div>
            )}
          </div>

          {/* Type + Reason */}
          <div className="card">
            <h4 style={{ color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={16} color="#D4AF37" /> Consultation Details
            </h4>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {[{ val: 'IN_PERSON', label: '🏥 In Person', desc: 'Visit the hospital' }, { val: 'VIDEO', label: '📹 Video Call', desc: 'Google Meet session' }].map(t => (
                <button key={t.val} type="button" onClick={() => f('type', t.val)} style={{
                  flex: 1, padding: '0.875rem', borderRadius: 12, border: 'none', cursor: 'pointer', textAlign: 'left',
                  background: form.type === t.val ? 'rgba(212,175,55,0.12)' : 'rgba(27,46,75,0.4)',
                  border: form.type === t.val ? '1.5px solid rgba(212,175,55,0.5)' : '1.5px solid rgba(255,255,255,0.06)',
                  transition: 'all 0.2s'
                }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: form.type === t.val ? '#D4AF37' : 'white', marginBottom: '0.2rem' }}>{t.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>{t.desc}</div>
                </button>
              ))}
            </div>
            <div className="form-group">
              <label className="form-label">Reason for Visit</label>
              <textarea placeholder="Describe your symptoms or reason for consultation..." value={form.reason} onChange={e => f('reason', e.target.value)} className="form-textarea" style={{ minHeight: 80 }} />
            </div>
          </div>

          {error && <div style={{ color: '#ef4444', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, fontSize: '0.87rem' }}>{error}</div>}

          {/* Payment notice */}
          {selectedDoctor && (
            <div style={{ padding: '0.875rem', background: 'rgba(26,115,232,0.08)', border: '1px solid rgba(26,115,232,0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CreditCard size={20} color="#60a5fa" />
              <div>
                <div style={{ color: '#60a5fa', fontWeight: 700, fontSize: '0.9rem' }}>Payment via GPay</div>
                <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>You'll be redirected to the GPay scanner to pay ₹{selectedDoctor.fee} after booking.</div>
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting || !form.doctorId || !form.time} className="btn btn-primary btn-lg btn-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <CreditCard size={18} />
            {submitting ? 'Booking...' : `Confirm & Pay ₹${selectedDoctor?.fee || 0}`}
          </button>
        </form>

        {/* Summary Card */}
        <div>
          <div className="card" style={{ position: 'sticky', top: '90px' }}>
            <h4 style={{ color: 'white', marginBottom: '1.25rem' }}>Booking Summary</h4>
            {[
              { label: 'Doctor', value: selectedDoctor ? selectedDoctor.user?.name : '—' },
              { label: 'Specialty', value: selectedDoctor ? selectedDoctor.specialty : '—' },
              { label: 'Hospital', value: selectedDoctor ? selectedDoctor.hospital?.name : '—' },
              { label: 'Date', value: form.date || '—' },
              { label: 'Time', value: form.time || '—' },
              { label: 'Type', value: form.type === 'VIDEO' ? '📹 Video (GMeet)' : '🏥 In Person' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: i < 5 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>{item.label}</span>
                <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600, textAlign: 'right', maxWidth: '55%' }}>{item.value}</span>
              </div>
            ))}
            {selectedDoctor && (
              <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'rgba(26,115,232,0.08)', border: '1px solid rgba(26,115,232,0.2)', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--gray-300)', fontWeight: 600 }}>Consultation Fee</span>
                  <span style={{ color: '#60a5fa', fontWeight: 800, fontSize: '1.1rem' }}>₹{selectedDoctor.fee}</span>
                </div>
                <div style={{ color: 'var(--gray-500)', fontSize: '0.78rem', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CreditCard size={11} /> Pay via GPay after booking
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
