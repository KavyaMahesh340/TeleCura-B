import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Pill, LogOut, Save } from 'lucide-react';

const NAV = [['Dashboard','/pharmacy-admin/dashboard'],['Medicines','/pharmacy-admin/medicines'],['Orders','/pharmacy-admin/orders'],['Profile','/pharmacy-admin/profile']];

export default function PharmacyAdminProfile() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [form, setForm] = useState({ name:'',address:'',city:'',phone:'',email:'',openTime:'',closeTime:'',deliveryRadius:'' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    portalFetch('/pharmacy-admin/profile').then(d => {
      if (d.success && d.pharmacy) setForm({ name:d.pharmacy.name, address:d.pharmacy.address, city:d.pharmacy.city, phone:d.pharmacy.phone, email:d.pharmacy.email||'', openTime:d.pharmacy.openTime, closeTime:d.pharmacy.closeTime, deliveryRadius:d.pharmacy.deliveryRadius });
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await portalFetch('/pharmacy-admin/profile', { method:'PUT', body: JSON.stringify(form) });
    setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #14532d, #16a34a)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><Pill size={28} color="white" /><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>{portalUser?.entityName}</h1></div>
        <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname === path ? '#16a34a' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #16a34a' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem' }}>{label}</Link>))}
      </div>
      <div style={{ padding:'2rem', maxWidth:600, margin:'0 auto' }}>
        <h2 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontSize:'1.5rem', fontWeight:800 }}>Pharmacy Profile</h2>
        <div style={{ background:'white', borderRadius:'20px', padding:'2rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
          {saved && <div style={{ background:'#f0fdf4', color:'#16a34a', padding:'0.75rem 1rem', borderRadius:'10px', marginBottom:'1.5rem', fontWeight:600 }}>✅ Saved!</div>}
          <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {[['Store Name','name','text'],['Address','address','text'],['City','city','text'],['Phone','phone','text'],['Email','email','email'],['Opening Time','openTime','time'],['Closing Time','closeTime','time'],['Delivery Radius (km)','deliveryRadius','number']].map(([label, field, type]) => (
              <div key={field}><label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.4rem' }}>{label}</label><input type={type} value={form[field]||''} onChange={e => setForm(f => ({...f, [field]: e.target.value}))} style={{ width:'100%', padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', boxSizing:'border-box' }} /></div>
            ))}
            <button type="submit" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.875rem', background:'#16a34a', color:'white', border:'none', borderRadius:'10px', cursor:'pointer', fontWeight:700, marginTop:'0.5rem' }}><Save size={16} /> Save Changes</button>
          </form>
        </div>
      </div>
    </div>
  );
}
