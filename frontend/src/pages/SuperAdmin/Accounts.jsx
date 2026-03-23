import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShieldCheck, LogOut, CheckCircle, XCircle, Plus, X, Save } from 'lucide-react';

const NAV = [['Dashboard','/admin/dashboard'],['Accounts','/admin/accounts'],['Payments','/admin/payments'],['QR Settings','/admin/qr-settings'],['Chatbot','/admin/chatbot'],['Users','/admin/users']];
const ROLE_COLORS = { HOSPITAL_ADMIN:'#2563eb', PHARMACY_ADMIN:'#16a34a', LAB_ADMIN:'#7c3aed', SUPER_ADMIN:'#dc2626' };
const ROLE_LABELS = { HOSPITAL_ADMIN:'Hospital Admin', PHARMACY_ADMIN:'Pharmacy Admin', LAB_ADMIN:'Lab Admin', SUPER_ADMIN:'Super Admin' };

export default function SuperAdminAccounts() {
  const { portalFetch, portalUser, portalLogout } = usePortalAuth();
  const [accounts, setAccounts] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ email:'', password:'', name:'', phone:'', role:'HOSPITAL_ADMIN', entityName:'' });
  const [adding, setAdding] = useState(false);

  const load = (role='') => { setLoading(true); portalFetch(`/admin/accounts${role ? `?role=${role}` : ''}`).then(d => { if(d.success) setAccounts(d.accounts); setLoading(false); }); };
  useEffect(load, []);

  const approve = async (id, isApproved) => { await portalFetch(`/admin/accounts/${id}/approve`, { method:'PUT', body: JSON.stringify({ isApproved }) }); load(filter); };
  const suspend = async (id, isSuspended) => { await portalFetch(`/admin/accounts/${id}/suspend`, { method:'PUT', body: JSON.stringify({ isSuspended }) }); load(filter); };

  const handleAdd = async (e) => {
    e.preventDefault(); setAdding(true);
    const d = await portalFetch('/admin/accounts', { method:'POST', body: JSON.stringify(addForm) });
    if(d.success) { setShowAdd(false); load(filter); } else { alert(d.message); }
    setAdding(false);
  };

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
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
          <h2 style={{ color:'#1e293b', margin:0, fontSize:'1.5rem', fontWeight:800 }}>Portal Accounts</h2>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              {['','HOSPITAL_ADMIN','PHARMACY_ADMIN','LAB_ADMIN'].map(r => (
                <button key={r} onClick={() => { setFilter(r); load(r); }} style={{ padding:'0.4rem 0.875rem', border:`1.5px solid ${filter===r ? '#dc2626' : '#e2e8f0'}`, background: filter===r ? '#fef2f2' : 'white', color: filter===r ? '#dc2626' : '#64748b', borderRadius:'8px', cursor:'pointer', fontSize:'0.8rem', fontWeight: filter===r ? 700 : 400 }}>{r ? ROLE_LABELS[r] : 'All'}</button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'#dc2626', color:'white', border:'none', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.85rem' }}><Plus size={14} /> Add Account</button>
          </div>
        </div>

        {loading ? <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>Loading...</div> : (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {accounts.map(acc => {
              const roleColor = ROLE_COLORS[acc.role] || '#64748b';
              return (
                <div key={acc.id} style={{ background:'white', borderRadius:'12px', padding:'1.25rem 1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9', display:'flex', alignItems:'center', gap:'1.5rem' }}>
                  <div style={{ width:44, height:44, borderRadius:'50%', background:roleColor+'20', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontWeight:800, color:roleColor }}>{acc.name.charAt(0)}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, color:'#1e293b' }}>{acc.name}</div>
                    <div style={{ color:'#64748b', fontSize:'0.85rem' }}>{acc.email}</div>
                    <div style={{ color:'#94a3b8', fontSize:'0.8rem' }}>{acc.entityName || '—'}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexShrink:0 }}>
                    <span style={{ padding:'0.25rem 0.6rem', borderRadius:'20px', background:roleColor+'15', color:roleColor, fontSize:'0.75rem', fontWeight:700 }}>{ROLE_LABELS[acc.role]}</span>
                    <span style={{ padding:'0.25rem 0.6rem', borderRadius:'20px', background: acc.isApproved ? '#f0fdf4' : '#fef9c3', color: acc.isApproved ? '#16a34a' : '#ca8a04', fontSize:'0.75rem', fontWeight:700 }}>{acc.isApproved ? 'Approved' : 'Pending'}</span>
                    {!acc.isApproved && <button onClick={() => approve(acc.id, true)} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.4rem 0.75rem', background:'#f0fdf4', color:'#16a34a', border:'none', borderRadius:'7px', cursor:'pointer', fontWeight:600, fontSize:'0.8rem' }}><CheckCircle size={12} /> Approve</button>}
                    {acc.isApproved && <button onClick={() => approve(acc.id, false)} style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.4rem 0.75rem', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:'7px', cursor:'pointer', fontWeight:600, fontSize:'0.8rem' }}><XCircle size={12} /> Revoke</button>}
                    <button onClick={() => suspend(acc.id, !acc.isSuspended)} style={{ padding:'0.4rem 0.75rem', background: acc.isSuspended ? '#f0fdf4' : '#fef9c3', color: acc.isSuspended ? '#16a34a' : '#ca8a04', border:'none', borderRadius:'7px', cursor:'pointer', fontWeight:600, fontSize:'0.8rem' }}>{acc.isSuspended ? 'Unsuspend' : 'Suspend'}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showAdd && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'1rem' }}>
          <div style={{ background:'white', borderRadius:'20px', padding:'2rem', width:'100%', maxWidth:480 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
              <h3 style={{ margin:0, color:'#1e293b', fontWeight:800 }}>Create Portal Account</h3>
              <button onClick={() => setShowAdd(false)} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <input required value={addForm.name} onChange={e => setAddForm(f=>({...f, name:e.target.value}))} placeholder="Full Name" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <input required type="email" value={addForm.email} onChange={e => setAddForm(f=>({...f, email:e.target.value}))} placeholder="Email" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <input value={addForm.password} onChange={e => setAddForm(f=>({...f, password:e.target.value}))} placeholder="Password (default: TeleCura@123)" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <input value={addForm.phone} onChange={e => setAddForm(f=>({...f, phone:e.target.value}))} placeholder="Phone number" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <select value={addForm.role} onChange={e => setAddForm(f=>({...f, role:e.target.value}))} style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }}>
                {Object.entries(ROLE_LABELS).map(([val, label]) => <option key={val} value={val}>{label}</option>)}
              </select>
              <input value={addForm.entityName} onChange={e => setAddForm(f=>({...f, entityName:e.target.value}))} placeholder="Entity name (Hospital/Pharmacy/Lab name)" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <div style={{ display:'flex', gap:'1rem' }}>
                <button type="button" onClick={() => setShowAdd(false)} style={{ flex:1, padding:'0.75rem', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'10px', cursor:'pointer', fontWeight:600, color:'#64748b' }}>Cancel</button>
                <button type="submit" disabled={adding} style={{ flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.75rem', background:'#dc2626', color:'white', border:'none', borderRadius:'10px', cursor:adding?'not-allowed':'pointer', fontWeight:700 }}>
                  <Save size={15} /> {adding ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
