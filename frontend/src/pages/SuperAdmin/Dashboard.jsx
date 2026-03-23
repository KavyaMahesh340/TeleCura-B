import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShieldCheck, LogOut, Users, Building2, ShoppingBag, Calendar, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

const NAV = [['Dashboard','/admin/dashboard'],['Accounts','/admin/accounts'],['Payments','/admin/payments'],['QR Settings','/admin/qr-settings'],['Chatbot','/admin/chatbot'],['Users','/admin/users']];

export default function SuperAdminDashboard() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => { portalFetch('/admin/dashboard').then(d => { if(d.success) setStats(d.stats); }); }, []);

  const cards = [
    { label:'Total Users', value: stats?.users ?? '—', icon: Users, color:'#2563eb', bg:'#eff6ff' },
    { label:'Hospitals', value: stats?.hospitals ?? '—', icon: Building2, color:'#16a34a', bg:'#f0fdf4' },
    { label:'Appointments', value: stats?.appointments ?? '—', icon: Calendar, color:'#7c3aed', bg:'#f5f3ff' },
    { label:'Orders', value: stats?.orders ?? '—', icon: ShoppingBag, color:'#d97706', bg:'#fffbeb' },
    { label:'Portal Accounts', value: stats?.portalAccounts ?? '—', icon: ShieldCheck, color:'#0891b2', bg:'#ecfeff' },
    { label:'Pending Approvals', value: stats?.pendingAccounts ?? '—', icon: AlertCircle, color:'#dc2626', bg:'#fef2f2' },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #7f1d1d, #dc2626)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><ShieldCheck size={28} color="white" /><div><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>TeleCura Super Admin</h1><p style={{ color:'rgba(255,255,255,0.7)', margin:0, fontSize:'0.85rem' }}>Platform Control Center</p></div></div>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          <span style={{ color:'rgba(255,255,255,0.8)', fontSize:'0.9rem' }}>{portalUser?.name}</span>
          <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
        </div>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex', overflowX:'auto' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname===path ? '#dc2626' : '#64748b', fontWeight: window.location.pathname===path ? 700 : 500, borderBottom: window.location.pathname===path ? '2px solid #dc2626' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem', whiteSpace:'nowrap' }}>{label}</Link>))}
      </div>

      <div style={{ padding:'2rem', maxWidth:1200, margin:'0 auto' }}>
        <h2 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontSize:'1.5rem', fontWeight:800 }}>Platform Overview</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'1.25rem', marginBottom:'2rem' }}>
          {cards.map(c => { const Icon = c.icon; return (
            <div key={c.label} style={{ background:'white', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem' }}>
                <div style={{ width:44, height:44, borderRadius:'10px', background:c.bg, display:'flex', alignItems:'center', justifyContent:'center' }}><Icon size={20} color={c.color} /></div>
              </div>
              <div style={{ fontSize:'2rem', fontWeight:900, color:'#1e293b' }}>{c.value}</div>
              <div style={{ color:'#64748b', fontSize:'0.875rem', marginTop:'0.25rem' }}>{c.label}</div>
            </div>
          ); })}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
          {[['Portal Accounts','/admin/accounts',ShieldCheck,'#0891b2','#ecfeff','Manage hospital, pharmacy, lab accounts'],['Payment Verification','/admin/payments',CheckCircle,'#16a34a','#f0fdf4','Verify patient UPI payments'],['GPay QR Settings','/admin/qr-settings',ShoppingBag,'#7c3aed','#f5f3ff','Upload GPay QR codes for payments']].map(([label, path, Icon, color, bg, desc]) => (
            <Link key={path} to={path} style={{ textDecoration:'none', background:'white', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9', display:'flex', alignItems:'center', gap:'1rem' }}>
              <div style={{ width:44, height:44, borderRadius:'10px', background:bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon size={20} color={color} /></div>
              <div style={{ flex:1 }}><div style={{ color:'#1e293b', fontWeight:700, fontSize:'0.9rem' }}>{label}</div><div style={{ color:'#64748b', fontSize:'0.8rem' }}>{desc}</div></div>
              <ArrowRight size={16} color="#94a3b8" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
