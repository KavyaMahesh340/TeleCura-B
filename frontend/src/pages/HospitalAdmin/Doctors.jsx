import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Plus, Edit2, Trash2, X, Save, Building2, LogOut } from 'lucide-react';

const SLOTS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00','18:00'];

const blankForm = { name: '', email: '', specialty: '', qualification: '', experience: '', fee: '', bio: '', availableSlots: [] };

export default function HospitalAdminDoctors() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    portalFetch('/hospital-admin/doctors').then(d => { if (d.success) setDoctors(d.doctors); setLoading(false); });
  };
  useEffect(load, []);

  const openAdd = () => { setEditId(null); setForm(blankForm); setError(''); setShowModal(true); };
  const openEdit = (doc) => {
    setEditId(doc.id);
    setForm({ name: doc.user?.name || '', email: doc.user?.email || '', specialty: doc.specialty, qualification: doc.qualification, experience: doc.experience, fee: doc.fee, bio: doc.bio || '', availableSlots: JSON.parse(doc.availableSlots || '[]') });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const url = editId ? `/hospital-admin/doctors/${editId}` : '/hospital-admin/doctors';
      const method = editId ? 'PUT' : 'POST';
      const d = await portalFetch(url, { method, body: JSON.stringify(form) });
      if (!d.success) throw new Error(d.message);
      setShowModal(false); load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this doctor?')) return;
    await portalFetch(`/hospital-admin/doctors/${id}`, { method: 'DELETE' });
    load();
  };

  const toggleSlot = (slot) => {
    setForm(f => ({ ...f, availableSlots: f.availableSlots.includes(slot) ? f.availableSlots.filter(s => s !== slot) : [...f.availableSlots, slot] }));
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Building2 size={28} color="white" />
          <div>
            <h1 style={{ color: 'white', margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>{portalUser?.entityName}</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.85rem' }}>Hospital Admin Portal</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{portalUser?.name}</span>
          <button onClick={portalLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex', gap: '0' }}>
        {[['Dashboard', '/hospital-admin/dashboard'], ['Doctors', '/hospital-admin/doctors'], ['Appointments', '/hospital-admin/appointments'], ['Profile', '/hospital-admin/profile']].map(([label, path]) => (
          <Link key={path} to={path} style={{ padding: '1rem 1.25rem', color: window.location.pathname === path ? '#2563eb' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #2563eb' : '2px solid transparent', textDecoration: 'none', fontSize: '0.9rem' }}>
            {label}
          </Link>
        ))}
      </div>

      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ color: '#1e293b', margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Doctors</h2>
          <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#2563eb', color: 'white', border: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}>
            <Plus size={16} /> Add Doctor
          </button>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading doctors...</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {doctors.map(doc => (
              <div key={doc.id} style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0 }}>
                    {doc.user?.name?.charAt(0) || 'D'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>{doc.user?.name}</div>
                    <div style={{ color: '#2563eb', fontSize: '0.82rem', fontWeight: 600 }}>{doc.specialty}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                  <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '0.5rem', textAlign: 'center' }}>
                    <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Experience</div>
                    <div style={{ color: '#1e293b', fontWeight: 700, fontSize: '0.9rem' }}>{doc.experience} yrs</div>
                  </div>
                  <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '0.5rem', textAlign: 'center' }}>
                    <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Fee</div>
                    <div style={{ color: '#1e293b', fontWeight: 700, fontSize: '0.9rem' }}>₹{doc.fee}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => openEdit(doc)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.6rem', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button onClick={() => handleDelete(doc.id)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.6rem', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: '#1e293b', fontWeight: 800 }}>{editId ? 'Edit Doctor' : 'Add New Doctor'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!editId && (
                <>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full Name (e.g., Dr. Ramesh Kumar)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
                  <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="Email Address" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
                </>
              )}
              <input required value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} placeholder="Specialty (e.g., Cardiologist)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              <input value={form.qualification} onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))} placeholder="Qualification (e.g., MBBS, MD)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <input type="number" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} placeholder="Experience (years)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
                <input type="number" value={form.fee} onChange={e => setForm(f => ({ ...f, fee: e.target.value }))} placeholder="Consultation Fee (₹)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              </div>
              <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Doctor bio (optional)" rows={3} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', resize: 'vertical' }} />
              <div>
                <p style={{ color: '#475569', fontWeight: 600, fontSize: '0.875rem', margin: '0 0 0.75rem 0' }}>Available Time Slots</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {SLOTS.map(s => (
                    <button key={s} type="button" onClick={() => toggleSlot(s)} style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', border: `1.5px solid ${form.availableSlots.includes(s) ? '#2563eb' : '#e2e8f0'}`, background: form.availableSlots.includes(s) ? '#eff6ff' : 'white', color: form.availableSlots.includes(s) ? '#2563eb' : '#64748b', cursor: 'pointer', fontSize: '0.8rem', fontWeight: form.availableSlots.includes(s) ? 700 : 400 }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700, opacity: saving ? 0.7 : 1 }}>
                  <Save size={15} /> {saving ? 'Saving...' : editId ? 'Update Doctor' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
