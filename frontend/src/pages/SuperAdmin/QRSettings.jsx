import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShieldCheck, LogOut, Upload, CheckCircle, QrCode } from 'lucide-react';

const NAV = [['Dashboard','/admin/dashboard'],['Accounts','/admin/accounts'],['Payments','/admin/payments'],['QR Settings','/admin/qr-settings'],['Chatbot','/admin/chatbot'],['Users','/admin/users']];
const TYPES = [
  { id:'APPOINTMENT', label:'Appointment Payments', desc:'Used when patients pay for doctor appointments', color:'#2563eb' },
  { id:'ORDER', label:'Medicine Orders', desc:'Used when patients pay for pharmacy orders', color:'#16a34a' },
  { id:'LAB_BOOKING', label:'Lab Test Bookings', desc:'Used when patients pay for Bonzer Labs tests', color:'#7c3aed' },
];
const API = 'http://localhost:5000/api';

export default function SuperAdminQRSettings() {
  const { portalToken, portalFetch, portalUser, portalLogout } = usePortalAuth();
  const [configs, setConfigs] = useState([]);
  const [selected, setSelected] = useState('APPOINTMENT');
  const [file, setFile] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const load = () => { portalFetch('/admin/qr-configs').then(d => { if(d.success) setConfigs(d.configs); }); };
  useEffect(load, []);

  const currentConfig = configs.find(c => c.paymentType === selected);

  useEffect(() => {
    if (currentConfig) { setUpiId(currentConfig.upiId); setAccountName(currentConfig.accountName); }
    else { setUpiId(''); setAccountName(''); }
  }, [selected, configs]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!file && !currentConfig) { alert('Please upload a QR image'); return; }
    setSaving(true); setSuccess('');

    const fd = new FormData();
    fd.append('paymentType', selected);
    fd.append('upiId', upiId);
    fd.append('accountName', accountName);
    if (file) fd.append('qrImage', file);

    try {
      const res = await fetch(`${API}/admin/qr-configs`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${portalToken}` },
        body: fd
      });
      const data = await res.json();
      if (data.success) { setSuccess(`QR for ${selected} updated successfully!`); setFile(null); load(); }
    } catch(err) { alert('Failed to save QR config'); }
    finally { setSaving(false); }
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

      <div style={{ padding:'2rem', maxWidth:1000, margin:'0 auto' }}>
        <h2 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontSize:'1.5rem', fontWeight:800 }}>GPay QR Code Settings</h2>
        <p style={{ color:'#64748b', margin:'0 0 2rem 0' }}>Upload GPay QR codes for each payment category. Patients will see these QR codes when making payments.</p>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:'2rem', alignItems:'start' }}>
          {/* Type Selector */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setSelected(t.id)} style={{ padding:'1.25rem', background: selected===t.id ? t.color+'15' : 'white', border:`2px solid ${selected===t.id ? t.color : '#e2e8f0'}`, borderRadius:'12px', cursor:'pointer', textAlign:'left' }}>
                <div style={{ color: selected===t.id ? t.color : '#1e293b', fontWeight:700, marginBottom:'0.3rem' }}>{t.label}</div>
                <div style={{ color:'#64748b', fontSize:'0.82rem' }}>{t.desc}</div>
                {configs.find(c=>c.paymentType===t.id) && <div style={{ color:'#16a34a', fontSize:'0.78rem', marginTop:'0.4rem' }}>✅ QR configured</div>}
              </button>
            ))}
          </div>

          {/* Editor */}
          <div style={{ background:'white', borderRadius:'20px', padding:'2rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
            <h3 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontWeight:800 }}>{TYPES.find(t=>t.id===selected)?.label}</h3>

            {success && <div style={{ background:'#f0fdf4', color:'#16a34a', padding:'0.875rem', borderRadius:'10px', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem', fontWeight:600, fontSize:'0.875rem' }}><CheckCircle size={16} /> {success}</div>}

            {currentConfig?.qrImageUrl && currentConfig.qrImageUrl !== '/uploads/qr/default_qr.png' && (
              <div style={{ marginBottom:'1.5rem', textAlign:'center' }}>
                <p style={{ color:'#64748b', fontSize:'0.85rem', marginBottom:'0.5rem' }}>Current QR Code:</p>
                <img src={`http://localhost:5000${currentConfig.qrImageUrl}`} alt="Current QR" style={{ width:160, height:160, objectFit:'contain', border:'1px solid #e2e8f0', borderRadius:'12px', padding:'0.5rem' }} />
              </div>
            )}

            <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div>
                <label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>UPI ID</label>
                <input required value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="e.g., telecura@upi or 9999999999@gpay" style={{ width:'100%', padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', boxSizing:'border-box' }} />
              </div>
              <div>
                <label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Account Name</label>
                <input required value={accountName} onChange={e => setAccountName(e.target.value)} placeholder="e.g., TeleCura Health" style={{ width:'100%', padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', boxSizing:'border-box' }} />
              </div>
              <div>
                <label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>GPay QR Code Image {currentConfig && '(leave empty to keep existing)'}</label>
                <div style={{ border:'2px dashed #e2e8f0', borderRadius:'12px', padding:'1.5rem', textAlign:'center', cursor:'pointer', background: file ? '#f0fdf4' : 'white' }} onClick={() => document.getElementById('qrInput').click()}>
                  {file ? (
                    <div style={{ color:'#16a34a' }}><CheckCircle size={28} style={{ margin:'0 auto 0.5rem' }} /><div style={{ fontWeight:600 }}>{file.name}</div></div>
                  ) : (
                    <div style={{ color:'#94a3b8' }}><QrCode size={28} style={{ margin:'0 auto 0.5rem' }} /><div style={{ fontWeight:600 }}>Click to upload QR image</div><div style={{ fontSize:'0.8rem' }}>PNG, JPG recommended (square image, ~300x300px)</div></div>
                  )}
                  <input id="qrInput" type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} style={{ display:'none' }} />
                </div>
              </div>
              <button type="submit" disabled={saving} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.875rem', background: saving ? '#e2e8f0' : '#dc2626', color: saving ? '#94a3b8' : 'white', border:'none', borderRadius:'10px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight:700 }}>
                <Upload size={16} /> {saving ? 'Saving...' : 'Save QR Configuration'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
