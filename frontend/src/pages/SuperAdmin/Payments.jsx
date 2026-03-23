import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShieldCheck, LogOut, CheckCircle, XCircle, Clock } from 'lucide-react';

const NAV = [['Dashboard','/admin/dashboard'],['Accounts','/admin/accounts'],['Payments','/admin/payments'],['QR Settings','/admin/qr-settings'],['Chatbot','/admin/chatbot'],['Users','/admin/users']];
const STATUS_COLOR = { PENDING:'#d97706', SUBMITTED:'#2563eb', VERIFIED:'#16a34a', REJECTED:'#dc2626' };

export default function SuperAdminPayments() {
  const { portalFetch, portalUser, portalLogout } = usePortalAuth();
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (s='') => { setLoading(true); portalFetch(`/admin/payments${s ? `?status=${s}` : ''}`).then(d => { if(d.success) setPayments(d.payments); setLoading(false); }); };
  useEffect(load, []);

  const verify = async (id, status) => { await portalFetch(`/admin/payments/${id}/verify`, { method:'PUT', body: JSON.stringify({ status }) }); load(filter); };

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #7f1d1d, #dc2626)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><ShieldCheck size={28} color="white" /><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>TeleCura Super Admin</h1></div>
        <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex', overflowX:'auto' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname===path ? '#dc2626' : '#64748b', fontWeight: window.location.pathname===path ? 700 : 500, borderBottom: window.location.pathname===path ? '2px solid #dc2626' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem', whiteSpace:'nowrap' }}>{label}</Link>))}
      </div>

      <div style={{ padding:'2rem', maxWidth:1200, margin:'0 auto' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
          <h2 style={{ color:'#1e293b', margin:0, fontSize:'1.5rem', fontWeight:800 }}>Payment Verification</h2>
          <div style={{ display:'flex', gap:'0.5rem' }}>
            {['','PENDING','SUBMITTED','VERIFIED','REJECTED'].map(s => (
              <button key={s} onClick={() => { setFilter(s); load(s); }} style={{ padding:'0.4rem 0.875rem', border:`1.5px solid ${filter===s ? '#dc2626' : '#e2e8f0'}`, background: filter===s ? '#fef2f2' : 'white', color: filter===s ? '#dc2626' : '#64748b', borderRadius:'8px', cursor:'pointer', fontSize:'0.8rem', fontWeight: filter===s ? 700 : 400 }}>{s||'All'}</button>
            ))}
          </div>
        </div>

        {loading ? <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>Loading...</div> : (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {payments.length===0 && <div style={{ textAlign:'center', padding:'3rem', color:'#94a3b8' }}>No payments found</div>}
            {payments.map(p => {
              const sc = STATUS_COLOR[p.status] || '#64748b';
              return (
                <div key={p.id} style={{ background:'white', borderRadius:'12px', padding:'1.25rem 1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9', display:'flex', alignItems:'center', gap:'1.5rem' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'0.4rem' }}>
                      <span style={{ fontWeight:700, color:'#1e293b' }}>₹{p.amount}</span>
                      <span style={{ padding:'0.2rem 0.5rem', background:'#f8fafc', color:'#64748b', borderRadius:'6px', fontSize:'0.75rem' }}>{p.referenceType}</span>
                    </div>
                    <div style={{ color:'#64748b', fontSize:'0.85rem' }}>Ref: {p.referenceId?.slice(-8)}</div>
                    {p.upiTxnId && <div style={{ color:'#94a3b8', fontSize:'0.8rem' }}>UPI: {p.upiTxnId}</div>}
                    {p.screenshotUrl && <a href={`http://localhost:5000${p.screenshotUrl}`} target="_blank" rel="noreferrer" style={{ color:'#2563eb', fontSize:'0.8rem' }}>View Screenshot</a>}
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexShrink:0 }}>
                    <span style={{ padding:'0.3rem 0.75rem', borderRadius:'20px', background:sc+'20', color:sc, fontSize:'0.8rem', fontWeight:700 }}>{p.status}</span>
                    {p.status==='SUBMITTED' && (
                      <>
                        <button onClick={() => verify(p.id,'VERIFIED')} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.5rem 0.875rem', background:'#f0fdf4', color:'#16a34a', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem' }}><CheckCircle size={14} /> Verify</button>
                        <button onClick={() => verify(p.id,'REJECTED')} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.5rem 0.875rem', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem' }}><XCircle size={14} /> Reject</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
