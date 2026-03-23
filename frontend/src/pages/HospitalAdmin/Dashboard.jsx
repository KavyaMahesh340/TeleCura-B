import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Users, Calendar, CheckCircle, Clock, Building2, ArrowRight, LogOut } from 'lucide-react';

export default function HospitalAdminDashboard() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    portalFetch('/hospital-admin/dashboard').then(d => { if (d.success) setStats(d.stats); });
  }, []);

  const cards = [
    { label: 'Total Doctors', value: stats?.doctors ?? '—', icon: Users, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Total Bookings', value: stats?.appointments ?? '—', icon: Calendar, color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Pending', value: stats?.pendingCount ?? '—', icon: Clock, color: '#d97706', bg: '#fffbeb' },
    { label: 'Confirmed', value: stats?.confirmedCount ?? '—', icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Building2 size={28} color="white" />
          <div>
            <h1 style={{ color: 'white', margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>{portalUser?.entityName || 'Hospital'}</h1>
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

      {/* Nav */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex', gap: '0' }}>
        {[['Dashboard', '/hospital-admin/dashboard'], ['Doctors', '/hospital-admin/doctors'], ['Appointments', '/hospital-admin/appointments'], ['Profile', '/hospital-admin/profile']].map(([label, path]) => (
          <Link key={path} to={path} style={{ padding: '1rem 1.25rem', color: window.location.pathname === path ? '#2563eb' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #2563eb' : '2px solid transparent', textDecoration: 'none', fontSize: '0.9rem' }}>
            {label}
          </Link>
        ))}
      </div>

      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ color: '#1e293b', margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Dashboard Overview</h2>
          <p style={{ color: '#64748b', margin: '0.3rem 0 0 0' }}>Welcome back, {portalUser?.name}</p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
          {cards.map(c => {
            const Icon = c.icon;
            return (
              <div key={c.label} style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} color={c.color} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#1e293b' }}>{c.value}</div>
                <div style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.25rem' }}>{c.label}</div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <Link to="/hospital-admin/doctors" style={{ textDecoration: 'none', background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="#2563eb" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#1e293b', fontWeight: 700 }}>Manage Doctors</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Add, edit, or remove doctors</div>
            </div>
            <ArrowRight size={18} color="#94a3b8" />
          </Link>

          <Link to="/hospital-admin/appointments" style={{ textDecoration: 'none', background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="#16a34a" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#1e293b', fontWeight: 700 }}>View Appointments</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Manage all patient bookings</div>
            </div>
            <ArrowRight size={18} color="#94a3b8" />
          </Link>
        </div>
      </div>
    </div>
  );
}
