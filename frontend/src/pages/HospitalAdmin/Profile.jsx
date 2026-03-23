import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Building2, LogOut, Save } from 'lucide-react';

export default function HospitalAdminProfile() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [form, setForm] = useState({ name: '', address: '', city: '', phone: '', email: '', specialties: '', beds: '' });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalFetch('/hospital-admin/profile').then(d => {
      if (d.success && d.hospital) { setForm({ name: d.hospital.name, address: d.hospital.address, city: d.hospital.city, phone: d.hospital.phone, email: d.hospital.email || '', specialties: d.hospital.specialties, beds: d.hospital.beds }); }
      setLoading(false);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await portalFetch('/hospital-admin/profile', { method: 'PUT', body: JSON.stringify(form) });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const nav = [['Dashboard', '/hospital-admin/dashboard'], ['Doctors', '/hospital-admin/doctors'], ['Appointments', '/hospital-admin/appointments'], ['Profile', '/hospital-admin/profile']];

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
        <button onClick={portalLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem' }}>
          <LogOut size={14} /> Logout
        </button>
      </div>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex' }}>
        {nav.map(([label, path]) => (<Link key={path} to={path} style={{ padding: '1rem 1.25rem', color: window.location.pathname === path ? '#2563eb' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #2563eb' : '2px solid transparent', textDecoration: 'none', fontSize: '0.9rem' }}>{label}</Link>))}
      </div>

      <div style={{ padding: '2rem', maxWidth: 600, margin: '0 auto' }}>
        <h2 style={{ color: '#1e293b', margin: '0 0 1.5rem 0', fontSize: '1.5rem', fontWeight: 800 }}>Hospital Profile</h2>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading...</div> : (
          <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            {saved && <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1.5rem', fontWeight: 600 }}>✅ Profile updated successfully!</div>}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[['Hospital Name', 'name', 'text'], ['Address', 'address', 'text'], ['City', 'city', 'text'], ['Phone', 'phone', 'text'], ['Email', 'email', 'email'], ['Specialties (comma-separated)', 'specialties', 'text'], ['Number of Beds', 'beds', 'number']].map(([label, field, type]) => (
                <div key={field}>
                  <label style={{ display: 'block', color: '#475569', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem' }}>{label}</label>
                  <input type={type} value={form[field] || ''} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', boxSizing: 'border-box' }} />
                </div>
              ))}
              <button type="submit" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.875rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, marginTop: '0.5rem' }}>
                <Save size={16} /> Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
