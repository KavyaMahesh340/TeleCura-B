import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Calendar, Building2, LogOut, CheckCircle, XCircle, Clock, FileText, Plus, Trash2, Send } from 'lucide-react';

const STATUS_CONFIG = {
  PENDING:   { color: '#d97706', bg: 'rgba(217,119,6,0.1)',   label: 'Pending' },
  CONFIRMED: { color: '#16a34a', bg: 'rgba(22,163,74,0.1)',   label: 'Confirmed' },
  CANCELLED: { color: '#dc2626', bg: 'rgba(220,38,38,0.1)',   label: 'Cancelled' },
  COMPLETED: { color: '#64748b', bg: 'rgba(100,116,139,0.08)', label: 'Completed' },
};

function PrescriptionModal({ appt, onClose, onDone, portalFetch, portalUser }) {
  const [diag, setDiag] = useState('');
  const [meds, setMeds] = useState([{ name: '', dosage: '', duration: '', frequency: '' }]);
  const [instructions, setInstructions] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const addMed = () => setMeds(p => [...p, { name: '', dosage: '', duration: '', frequency: '' }]);
  const removeMed = (i) => setMeds(p => p.filter((_, idx) => idx !== i));
  const updateMed = (i, field, val) => setMeds(p => p.map((m, idx) => idx === i ? { ...m, [field]: val } : m));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!diag.trim()) return setError('Diagnosis is required');
    const filledMeds = meds.filter(m => m.name.trim());
    if (!filledMeds.length) return setError('At least one medicine is required');
    setSubmitting(true); setError('');
    try {
      await portalFetch(`/hospital-admin/appointments/${appt.id}/prescription`, {
        method: 'POST',
        body: JSON.stringify({
          diagnosis: diag,
          medicines: filledMeds,
          instructions,
          followUpDate: followUp || null,
          doctorName: appt.doctor?.user?.name || portalUser?.entityName || 'Attending Doctor'
        })
      });
      setDone(true);
      setTimeout(onDone, 1600);
    } catch (err) { setError(err.message || 'Failed to publish'); }
    finally { setSubmitting(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: 'white', borderRadius: 20, padding: '2rem', maxWidth: 620, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        {done ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#f0fdf4', border: '2px solid #16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <CheckCircle size={36} color="#16a34a" />
            </div>
            <h3 style={{ color: '#1e293b', margin: '0 0 0.5rem' }}>Prescription Published!</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Patient has been notified via the app.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} color="#2563eb" />
                </div>
                <div>
                  <h3 style={{ color: '#1e293b', margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Digital Prescription</h3>
                  <p style={{ color: '#64748b', margin: 0, fontSize: '0.82rem' }}>Patient: {appt.patient?.name} • {appt.date} at {appt.time}</p>
                </div>
              </div>
              <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>

            {/* Preview header */}
            <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', borderRadius: 14, padding: '1.25rem', marginBottom: '1.25rem', color: 'white' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.15rem' }}>TeleCura Healthcare</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.85 }}>Dr. {appt.doctor?.user?.name || 'Attending Doctor'} • {appt.hospital?.name || 'Hospital'}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '0.4rem' }}>Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Diagnosis */}
              <div>
                <label style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '0.4rem', fontSize: '0.88rem' }}>Diagnosis *</label>
                <textarea required value={diag} onChange={e => setDiag(e.target.value)} placeholder="e.g., Acute pharyngitis, Viral fever" rows={2}
                  style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </div>

              {/* Medicines */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <label style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.88rem' }}>Medicines *</label>
                  <button type="button" onClick={addMed} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.35rem 0.75rem', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                    <Plus size={13} /> Add
                  </button>
                </div>
                {meds.map((med, i) => (
                  <div key={i} style={{ background: '#f8fafc', borderRadius: 12, padding: '0.875rem', marginBottom: '0.625rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <input value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} placeholder="Medicine name *" style={{ flex: 1, padding: '0.5rem 0.75rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                      {meds.length > 1 && (
                        <button type="button" onClick={() => removeMed(i)} style={{ width: 32, height: 32, borderRadius: 8, background: '#fef2f2', border: 'none', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Trash2 size={14} /></button>
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                      <input value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} placeholder="Dosage (e.g. 500mg)" style={{ padding: '0.5rem 0.65rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                      <input value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} placeholder="Freq (e.g. 3×/day)" style={{ padding: '0.5rem 0.65rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                      <input value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} placeholder="Duration (e.g. 5 days)" style={{ padding: '0.5rem 0.65rem', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Instructions */}
              <div>
                <label style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '0.4rem', fontSize: '0.88rem' }}>General Instructions</label>
                <textarea value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="e.g., Take after meals, drink plenty of water, rest well..." rows={2}
                  style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </div>

              {/* Follow up */}
              <div>
                <label style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '0.4rem', fontSize: '0.88rem' }}>Follow-up Date (optional)</label>
                <input type="date" value={followUp} onChange={e => setFollowUp(e.target.value)} min={new Date().toISOString().split('T')[0]}
                  style={{ padding: '0.65rem 0.875rem', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', color: '#1e293b' }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </div>

              {error && <div style={{ color: '#dc2626', padding: '0.65rem', background: '#fef2f2', borderRadius: 8, fontSize: '0.85rem', border: '1px solid rgba(220,38,38,0.2)' }}>{error}</div>}

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button type="button" onClick={onClose} style={{ flex: 1, padding: '0.75rem', borderRadius: 10, background: '#f1f5f9', border: 'none', color: '#64748b', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} style={{ flex: 2, padding: '0.75rem', borderRadius: 10, background: submitting ? '#93c5fd' : 'linear-gradient(135deg,#2563eb,#1d4ed8)', border: 'none', color: 'white', fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <Send size={16} /> {submitting ? 'Publishing...' : 'Publish & Notify Patient'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function HospitalAdminAppointments() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [prescTarget, setPrescTarget] = useState(null);

  const load = (status = '') => {
    setLoading(true);
    const q = status ? `?status=${status}` : '';
    portalFetch(`/hospital-admin/appointments${q}`).then(d => {
      if (d.success) setAppointments(d.appointments);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await portalFetch(`/hospital-admin/appointments/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
    load(filter);
  };

  // Parse prescription from notes
  const getPrescription = (notes) => {
    if (!notes) return null;
    try {
      const prescStr = notes.includes('PRESCRIPTION:')
        ? notes.split('PRESCRIPTION:').pop()
        : null;
      return prescStr ? JSON.parse(prescStr) : null;
    } catch { return null; }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', padding: '1.25rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Building2 size={26} color="white" />
          <div>
            <h1 style={{ color: 'white', margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>{portalUser?.entityName}</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.82rem' }}>Hospital Admin</p>
          </div>
        </div>
        <button onClick={portalLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '0.45rem 0.875rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem' }}>
          <LogOut size={13} /> Logout
        </button>
      </div>

      {/* Nav */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex', gap: '0' }}>
        {[['Dashboard', '/hospital-admin/dashboard'], ['Doctors', '/hospital-admin/doctors'], ['Appointments', '/hospital-admin/appointments'], ['Profile', '/hospital-admin/profile']].map(([label, path]) => (
          <Link key={path} to={path} style={{ padding: '0.875rem 1.125rem', color: window.location.pathname === path ? '#2563eb' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #2563eb' : '2px solid transparent', textDecoration: 'none', fontSize: '0.875rem' }}>
            {label}
          </Link>
        ))}
      </div>

      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        {/* Title + filters */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ color: '#1e293b', margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Appointments</h2>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {['', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map(s => (
              <button key={s} onClick={() => { setFilter(s); load(s); }} style={{ padding: '0.45rem 0.875rem', border: `1.5px solid ${filter === s ? '#2563eb' : '#e2e8f0'}`, background: filter === s ? '#eff6ff' : 'white', color: filter === s ? '#2563eb' : '#64748b', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: filter === s ? 700 : 400 }}>
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {appointments.length === 0 && <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>No appointments found</div>}
            {appointments.map(appt => {
              const cfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.PENDING;
              const prescription = getPrescription(appt.notes);
              return (
                <div key={appt.id} style={{ background: 'white', borderRadius: 14, padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: `1px solid ${prescription ? 'rgba(22,163,74,0.2)' : '#f1f5f9'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    {/* Icon */}
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Calendar size={20} color="#2563eb" />
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>{appt.patient?.name}</div>
                      <div style={{ color: '#64748b', fontSize: '0.83rem', marginTop: '0.15rem' }}>
                        Dr. {appt.doctor?.user?.name} · {appt.date} at {appt.time} · {appt.type}
                      </div>
                      {appt.reason && <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.1rem' }}>{appt.reason}</div>}
                      {prescription && (
                        <div style={{ marginTop: '0.4rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.6rem', background: '#f0fdf4', border: '1px solid rgba(22,163,74,0.25)', borderRadius: '100px', color: '#16a34a', fontSize: '0.75rem', fontWeight: 600 }}>
                          <FileText size={11} /> Prescription Published · {prescription.diagnosis}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <span style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', background: cfg.bg, color: cfg.color, fontSize: '0.78rem', fontWeight: 700 }}>{cfg.label}</span>

                      {appt.status === 'PENDING' && (
                        <>
                          <button onClick={() => updateStatus(appt.id, 'CONFIRMED')} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.45rem 0.8rem', background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                            <CheckCircle size={13} /> Confirm
                          </button>
                          <button onClick={() => updateStatus(appt.id, 'CANCELLED')} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.45rem 0.8rem', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                            <XCircle size={13} /> Cancel
                          </button>
                        </>
                      )}

                      {appt.status === 'CONFIRMED' && (
                        <button onClick={() => updateStatus(appt.id, 'COMPLETED')} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.45rem 0.8rem', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                          <Clock size={13} /> Mark Done
                        </button>
                      )}

                      {/* Prescription button — for CONFIRMED or COMPLETED */}
                      {(appt.status === 'CONFIRMED' || appt.status === 'COMPLETED') && (
                        <button onClick={() => setPrescTarget(appt)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.45rem 0.8rem', background: prescription ? '#f0fdf4' : '#eff6ff', color: prescription ? '#16a34a' : '#2563eb', border: prescription ? '1px solid rgba(22,163,74,0.3)' : '1px solid rgba(37,99,235,0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem' }}>
                          <FileText size={13} /> {prescription ? 'Update Rx' : '+ Write Rx'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Show prescription summary if published */}
                  {prescription && (
                    <div style={{ marginTop: '0.875rem', padding: '0.875rem', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.85rem', marginBottom: '0.5rem' }}>📋 Prescription Summary</div>
                      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                          <span style={{ fontWeight: 600 }}>Diagnosis:</span> {prescription.diagnosis}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                          <span style={{ fontWeight: 600 }}>Medicines:</span> {prescription.medicines.map(m => m.name).filter(Boolean).join(', ')}
                        </div>
                        {prescription.followUpDate && (
                          <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                            <span style={{ fontWeight: 600 }}>Follow-up:</span> {prescription.followUpDate}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Prescription Modal */}
      {prescTarget && (
        <PrescriptionModal
          appt={prescTarget}
          portalFetch={portalFetch}
          portalUser={portalUser}
          onClose={() => setPrescTarget(null)}
          onDone={() => { setPrescTarget(null); load(filter); }}
        />
      )}
    </div>
  );
}
