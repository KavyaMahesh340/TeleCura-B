import { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { Syringe, Plus, CheckCircle, Calendar, Baby, X } from 'lucide-react';

export default function Vaccinations() {
  const { t } = useLanguage();
  const [schedule, setSchedule] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [activeTab, setActiveTab] = useState('records');
  const [addForm, setAddForm] = useState({ childName: '', childDob: '', vaccinationId: '', scheduledDate: '' });
  const [submitting, setSubmitting] = useState(false);
  const [addError, setAddError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/vaccinations/schedule'), api.get('/vaccinations/records')])
      .then(([s, r]) => { setSchedule(s.vaccinations || []); setRecords(r.records || []); })
      .catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true); setAddError('');
    try {
      await api.post('/vaccinations/record', addForm);
      setShowAdd(false); setAddForm({ childName: '', childDob: '', vaccinationId: '', scheduledDate: '' });
      load();
    } catch (err) { setAddError(err.message || 'Failed to add reminder'); }
    finally { setSubmitting(false); }
  };

  const markDone = async (id) => {
    try { await api.put(`/vaccinations/records/${id}/done`); load(); } catch (e) { alert(e.message); }
  };

  // Group records by child
  const byChild = {};
  records.forEach(r => {
    if (!byChild[r.childName]) byChild[r.childName] = { dob: r.childDob, records: [] };
    byChild[r.childName].records.push(r);
  });

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>{t('vacc.title')}</h1>
          <p>Track immunization schedules for your children</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary btn-sm">
          <Plus size={15} /> {t('vacc.addReminder')}
        </button>
      </div>

      <div className="tabs" style={{ maxWidth: 400 }}>
        <button className={`tab ${activeTab === 'records' ? 'active' : ''}`} onClick={() => setActiveTab('records')}>{t('vacc.myChildren')}</button>
        <button className={`tab ${activeTab === 'schedule' ? 'active' : ''}`} onClick={() => setActiveTab('schedule')}>{t('vacc.schedule')}</button>
      </div>

      {activeTab === 'records' && (
        Object.keys(byChild).length === 0 ? (
          <div className="empty-state">
            <Baby size={56} />
            <p style={{ marginTop: '1rem', fontSize: '1rem' }}>No vaccination records yet</p>
            <p style={{ color: 'var(--gray-500)', fontSize: '0.88rem', marginTop: '0.4rem' }}>Add your child and track their immunization schedule</p>
            <button onClick={() => setShowAdd(true)} className="btn btn-primary btn-sm" style={{ marginTop: '1.25rem' }}>{t('vacc.addChild')}</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {Object.entries(byChild).map(([childName, data]) => (
              <div key={childName} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(212,175,55,0.2),rgba(27,46,75,0.8))', border: '2px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Baby size={20} color="#D4AF37" />
                  </div>
                  <div>
                    <h4 style={{ color: 'white' }}>{childName}</h4>
                    <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>DOB: {data.dob} • {data.records.filter(r => r.done).length}/{data.records.length} vaccinations done</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>Vaccination Progress</span>
                    <span style={{ color: '#D4AF37', fontWeight: 700, fontSize: '0.8rem' }}>{Math.round((data.records.filter(r => r.done).length / data.records.length) * 100)}%</span>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: '100px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round((data.records.filter(r => r.done).length / data.records.length) * 100)}%`, background: 'linear-gradient(90deg, #D4AF37, #F0C040)', borderRadius: '100px', transition: 'width 0.5s' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {data.records.map((r, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: r.done ? 'rgba(16,185,129,0.05)' : 'rgba(10,22,40,0.4)', borderRadius: 10, border: r.done ? '1px solid rgba(16,185,129,0.15)' : '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: r.done ? 'rgba(16,185,129,0.15)' : 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {r.done ? <CheckCircle size={16} color="#10b981" /> : <Syringe size={14} color="#D4AF37" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: r.done ? '#10b981' : 'white', fontSize: '0.88rem' }}>{r.vaccination?.name}</div>
                        <div style={{ color: 'var(--gray-500)', fontSize: '0.76rem', marginTop: '0.1rem' }}>
                          {r.done ? `✓ Given on ${r.doneDate}` : `Scheduled: ${r.scheduledDate}`}
                        </div>
                      </div>
                      {!r.done && (
                        <button onClick={() => markDone(r.id)} className="btn btn-sm" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', flexShrink: 0 }}>
                          Mark Done
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'schedule' && (
        <div>
          <div style={{ marginBottom: '1.25rem', padding: '1rem', background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: 12 }}>
            <p style={{ color: 'var(--gray-300)', fontSize: '0.88rem' }}>📋 National Immunization Schedule (India) — recommended vaccinations from birth to 18 months and beyond.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {schedule.map((vac, i) => (
              <div key={i} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1.1rem' }}>
                <div style={{ minWidth: 64, background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: 8, padding: '0.4rem 0.6rem', textAlign: 'center' }}>
                  <div style={{ color: '#D4AF37', fontWeight: 800, fontSize: '0.9rem' }}>{vac.ageMonths === 0 ? 'Birth' : `${vac.ageMonths}m`}</div>
                  <div style={{ color: 'var(--gray-500)', fontSize: '0.7rem' }}>age</div>
                </div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ color: 'white', lineHeight: 1.3 }}>{vac.name}</h5>
                  {vac.description && <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem', marginTop: '0.2rem', lineHeight: 1.5 }}>{vac.description}</p>}
                </div>
                <span style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: '100px', padding: '0.2rem 0.6rem', color: '#D4AF37', fontSize: '0.72rem', fontWeight: 600, flexShrink: 0 }}>{vac.doses} dose{vac.doses > 1 ? 's' : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('vacc.addReminder')}</h3>
              <button className="modal-close" onClick={() => setShowAdd(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Child's Name *</label>
                <input required placeholder="e.g. Arjun" value={addForm.childName} onChange={e => setAddForm(p => ({ ...p, childName: e.target.value }))} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Child's Date of Birth *</label>
                <input type="date" required value={addForm.childDob} onChange={e => setAddForm(p => ({ ...p, childDob: e.target.value }))} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Vaccine *</label>
                <select required value={addForm.vaccinationId} onChange={e => setAddForm(p => ({ ...p, vaccinationId: e.target.value }))} className="form-select">
                  <option value="">Select vaccine</option>
                  {schedule.map(v => (
                    <option key={v.id} value={v.id}>{v.name} (at {v.ageMonths === 0 ? 'birth' : `${v.ageMonths} months`})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Scheduled Date *</label>
                <input type="date" required value={addForm.scheduledDate} onChange={e => setAddForm(p => ({ ...p, scheduledDate: e.target.value }))} className="form-input" />
              </div>
              {addError && <div style={{ color: '#ef4444', fontSize: '0.85rem' }}>{addError}</div>}
              <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
                {submitting ? t('common.loading') : t('vacc.addReminder')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
