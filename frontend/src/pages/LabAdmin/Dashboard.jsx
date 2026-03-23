import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { FlaskConical, LogOut, Upload, CheckCircle, ArrowRight, Users, TestTube, Calendar } from 'lucide-react';

const NAV = [['Dashboard','/lab-admin/dashboard'],['Tests','/lab-admin/tests'],['Bookings','/lab-admin/bookings'],['Reports','/lab-admin/reports']];

export default function LabAdminDashboard() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => { portalFetch('/lab-admin/dashboard').then(d => { if(d.success) setStats(d.stats); }); }, []);

  const cards = [
    { label:'Total Tests', value: stats?.testCount ?? '—', icon: TestTube, color:'#7c3aed', bg:'#f5f3ff' },
    { label:'Total Bookings', value: stats?.totalBookings ?? '—', icon: Calendar, color:'#2563eb', bg:'#eff6ff' },
    { label:'Pending Bookings', value: stats?.pendingBookings ?? '—', icon: Users, color:'#d97706', bg:'#fffbeb' },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #4c1d95, #7c3aed)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><FlaskConical size={28} color="white" /><div><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>{portalUser?.entityName}</h1><p style={{ color:'rgba(255,255,255,0.7)', margin:0, fontSize:'0.85rem' }}>Lab Admin Portal</p></div></div>
        <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname===path ? '#7c3aed' : '#64748b', fontWeight: window.location.pathname===path ? 700 : 500, borderBottom: window.location.pathname===path ? '2px solid #7c3aed' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem' }}>{label}</Link>))}
      </div>
      <div style={{ padding:'2rem', maxWidth:1100, margin:'0 auto' }}>
        <h2 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontSize:'1.5rem', fontWeight:800 }}>Bonzer Labs Dashboard</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'1.25rem', marginBottom:'2rem' }}>
          {cards.map(c => { const Icon = c.icon; return (
            <div key={c.label} style={{ background:'white', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9' }}>
              <div style={{ width:44, height:44, borderRadius:'10px', background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}><Icon size={20} color={c.color} /></div>
              <div style={{ fontSize:'2rem', fontWeight:900, color:'#1e293b' }}>{c.value}</div>
              <div style={{ color:'#64748b', fontSize:'0.875rem', marginTop:'0.25rem' }}>{c.label}</div>
            </div>
          ); })}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1.25rem' }}>
          {[['Manage Tests', '/lab-admin/tests', TestTube, '#7c3aed', '#f5f3ff', 'Add, edit lab tests'],['View Bookings', '/lab-admin/bookings', Calendar, '#2563eb', '#eff6ff', 'Confirm or cancel bookings'],['Upload Reports', '/lab-admin/reports', Upload, '#16a34a', '#f0fdf4', 'Upload patient PDF reports']].map(([label, path, Icon, color, bg, desc]) => (
            <Link key={path} to={path} style={{ textDecoration:'none', background:'white', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9', display:'flex', alignItems:'center', gap:'1rem' }}>
              <div style={{ width:48, height:48, borderRadius:'12px', background:bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon size={22} color={color} /></div>
              <div style={{ flex:1 }}><div style={{ color:'#1e293b', fontWeight:700 }}>{label}</div><div style={{ color:'#64748b', fontSize:'0.82rem' }}>{desc}</div></div>
              <ArrowRight size={18} color="#94a3b8" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
