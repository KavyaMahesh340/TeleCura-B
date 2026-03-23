import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortalAuth } from '../context/PortalAuthContext';
import { Building2, Pill, FlaskConical, ShieldCheck, Eye, EyeOff, ArrowRight, ArrowLeft, Lock, Mail } from 'lucide-react';

const ROLES = [
  { id: 'HOSPITAL_ADMIN', label: 'Hospital Admin', icon: Building2, color: '#2563eb', bg: '#eff6ff', desc: 'Manage doctors & bookings' },
  { id: 'PHARMACY_ADMIN', label: 'Pharmacy', icon: Pill, color: '#16a34a', bg: '#f0fdf4', desc: 'Manage medicines & orders' },
  { id: 'LAB_ADMIN', label: 'Bonzer Labs', icon: FlaskConical, color: '#7c3aed', bg: '#f5f3ff', desc: 'Manage tests & reports' },
  { id: 'SUPER_ADMIN', label: 'Super Admin', icon: ShieldCheck, color: '#dc2626', bg: '#fef2f2', desc: 'Platform-wide control' },
];

const REDIRECTS = {
  HOSPITAL_ADMIN: '/hospital-admin/dashboard',
  PHARMACY_ADMIN: '/pharmacy-admin/dashboard',
  LAB_ADMIN: '/lab-admin/dashboard',
  SUPER_ADMIN: '/admin/dashboard',
};

const DEMO_CREDS = {
  HOSPITAL_ADMIN: { email: 'admin@apollo.com', password: 'TeleCura@123' },
  PHARMACY_ADMIN: { email: 'admin@medplus.com', password: 'TeleCura@123' },
  LAB_ADMIN: { email: 'admin@bonzerlabs.com', password: 'TeleCura@123' },
  SUPER_ADMIN: { email: 'superadmin@telecura.com', password: 'TeleCura@123' },
};

export default function PortalLogin() {
  const [selectedRole, setSelectedRole] = useState('HOSPITAL_ADMIN');
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { portalLogin } = usePortalAuth();
  const navigate = useNavigate();

  const role = ROLES.find(r => r.id === selectedRole);

  const fillDemo = () => {
    const creds = DEMO_CREDS[selectedRole];
    setForm({ email: creds.email, password: creds.password });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await portalLogin(form.email, form.password, selectedRole);
      navigate(REDIRECTS[selectedRole]);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 900, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* Left: Role Selector */}
        <div>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ color: 'white', fontSize: '2rem', fontWeight: 900, margin: 0 }}>
              Tele<span style={{ color: '#f0c040' }}>Cura</span>
            </h1>
            <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>Provider & Admin Portal</p>
          </div>

          <h2 style={{ color: '#e2e8f0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Select your portal</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {ROLES.map(r => {
              const Icon = r.icon;
              const isActive = selectedRole === r.id;
              return (
                <button key={r.id} onClick={() => setSelectedRole(r.id)} style={{
                  display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem',
                  background: isActive ? r.bg : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${isActive ? r.color : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '12px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
                }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: isActive ? r.color : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={20} color={isActive ? 'white' : '#94a3b8'} />
                  </div>
                  <div>
                    <div style={{ color: isActive ? r.color : '#e2e8f0', fontWeight: 700, fontSize: '0.95rem' }}>{r.label}</div>
                    <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.2rem' }}>{r.desc}</div>
                  </div>
                  {isActive && <ArrowRight size={16} color={r.color} style={{ marginLeft: 'auto' }} />}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(240,192,64,0.1)', border: '1px solid rgba(240,192,64,0.2)', borderRadius: '10px' }}>
            <p style={{ color: '#f0c040', fontSize: '0.82rem', fontWeight: 600, margin: '0 0 0.5rem 0' }}>🔐 Demo Credentials</p>
            <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: 0 }}>All portals use password: <strong style={{ color: '#e2e8f0' }}>TeleCura@123</strong></p>
            <button onClick={fillDemo} style={{ marginTop: '0.5rem', background: 'rgba(240,192,64,0.2)', border: '1px solid rgba(240,192,64,0.3)', color: '#f0c040', borderRadius: '6px', padding: '0.3rem 0.75rem', cursor: 'pointer', fontSize: '0.8rem' }}>
              Fill Demo Credentials
            </button>
          </div>
        </div>

        {/* Right: Login Form */}
        <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: role.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {<role.icon size={22} color="white" />}
            </div>
            <div>
              <h3 style={{ color: 'white', margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{role.label}</h3>
              <p style={{ color: '#64748b', margin: 0, fontSize: '0.85rem' }}>Sign in to your portal</p>
            </div>
          </div>

          {error && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: '10px', marginBottom: '1.25rem', color: '#f87171', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type="email" required value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="admin@hospital.com"
                  style={{ width: '100%', paddingLeft: '2.75rem', paddingRight: '1rem', paddingTop: '0.75rem', paddingBottom: '0.75rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type={showPwd ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Your portal password"
                  style={{ width: '100%', paddingLeft: '2.75rem', paddingRight: '3rem', paddingTop: '0.75rem', paddingBottom: '0.75rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              padding: '0.875rem', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? '#475569' : role.color, color: 'white', fontWeight: 700, fontSize: '0.95rem',
              marginTop: '0.5rem', transition: 'all 0.2s'
            }}>
              {loading ? 'Signing in...' : <><span>Sign In to {role.label}</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <a href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.85rem', textDecoration: 'none', padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#94a3b8'; }}>
              <ArrowLeft size={14} /> Back to Patient Sign-In
            </a>
          </div>
        </div>
      </div>

      <style>{`@media (max-width: 700px) { div[style*="gridTemplateColumns: '1fr 1fr'"] { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
