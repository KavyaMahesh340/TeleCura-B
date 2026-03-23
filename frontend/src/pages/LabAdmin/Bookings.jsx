import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { FlaskConical, LogOut, CheckCircle, XCircle, Clock } from 'lucide-react';

const NAV = [['Dashboard','/lab-admin/dashboard'],['Tests','/lab-admin/tests'],['Bookings','/lab-admin/bookings'],['Reports','/lab-admin/reports']];

export default function LabAdminBookings() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (s='') => { setLoading(true); portalFetch(`/lab-admin/bookings${s ? `?status=${s}` : ''}`).then(d => { if(d.success) setBookings(d.bookings); setLoading(false); }); };
  useEffect(load, []);

  const updateStatus = async (id, status) => {
    await portalFetch(`/lab-admin/bookings/${id}`, { method:'PUT', body: JSON.stringify({ status }) });
    load(filter);
  };

  const STATUS_COLOR = { PENDING:'#d97706', CONFIRMED:'#2563eb', COMPLETED:'#16a34a', CANCELLED:'#dc2626' };

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #4c1d95, #7c3aed)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><FlaskConical size={28} color="white" /><div><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>{portalUser?.entityName}</h1><p style={{ color:'rgba(255,255,255,0.7)', margin:0, fontSize:'0.85rem' }}>Lab Admin</p></div></div>
        <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname===path ? '#7c3aed' : '#64748b', fontWeight: window.location.pathname===path ? 700 : 500, borderBottom: window.location.pathname===path ? '2px solid #7c3aed' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem' }}>{label}</Link>))}
      </div>
      <div style={{ padding:'2rem', maxWidth:1100, margin:'0 auto' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
          <h2 style={{ color:'#1e293b', margin:0, fontSize:'1.5rem', fontWeight:800 }}>Lab Bookings</h2>
          <div style={{ display:'flex', gap:'0.5rem' }}>
            {['','PENDING','CONFIRMED','COMPLETED','CANCELLED'].map(s => (
              <button key={s} onClick={() => { setFilter(s); load(s); }} style={{ padding:'0.4rem 0.875rem', border:`1.5px solid ${filter===s ? '#7c3aed' : '#e2e8f0'}`, background: filter===s ? '#f5f3ff' : 'white', color: filter===s ? '#7c3aed' : '#64748b', borderRadius:'8px', cursor:'pointer', fontSize:'0.8rem', fontWeight: filter===s ? 700 : 400 }}>{s||'All'}</button>
            ))}
          </div>
        </div>
        {loading ? <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>Loading...</div> : (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {bookings.length===0 && <div style={{ textAlign:'center', padding:'3rem', color:'#94a3b8' }}>No bookings found</div>}
            {bookings.map(b => (
              <div key={b.id} style={{ background:'white', borderRadius:'12px', padding:'1.25rem 1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9', display:'flex', alignItems:'center', gap:'1.5rem' }}>
                <FlaskConical size={20} color="#7c3aed" style={{ flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:'#1e293b' }}>{b.patient?.name}</div>
                  <div style={{ color:'#64748b', fontSize:'0.85rem' }}>{b.test?.name} · {b.date} at {b.time}</div>
                  <div style={{ color:'#94a3b8', fontSize:'0.8rem' }}>{b.homeCollection ? '🏠 Home Collection' : '🏥 Walk-in'} · ₹{b.totalAmount}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexShrink:0 }}>
                  <span style={{ padding:'0.3rem 0.75rem', borderRadius:'20px', background:(STATUS_COLOR[b.status]||'#64748b')+'20', color:STATUS_COLOR[b.status]||'#64748b', fontSize:'0.8rem', fontWeight:700 }}>{b.status}</span>
                  {b.status==='PENDING' && (
                    <>
                      <button onClick={() => updateStatus(b.id,'CONFIRMED')} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.5rem 0.875rem', background:'#f5f3ff', color:'#7c3aed', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem' }}><CheckCircle size={14} /> Confirm</button>
                      <button onClick={() => updateStatus(b.id,'CANCELLED')} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.5rem 0.875rem', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem' }}><XCircle size={14} /> Cancel</button>
                    </>
                  )}
                  {b.status==='CONFIRMED' && (
                    <Link to="/lab-admin/reports" state={{ bookingId: b.id }} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.5rem 0.875rem', background:'#f0fdf4', color:'#16a34a', borderRadius:'8px', textDecoration:'none', fontWeight:600, fontSize:'0.82rem' }}><Clock size={14} /> Upload Report</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
