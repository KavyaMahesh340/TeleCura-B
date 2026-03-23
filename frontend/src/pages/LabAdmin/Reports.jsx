import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { FlaskConical, LogOut, Upload, CheckCircle } from 'lucide-react';

const NAV = [['Dashboard','/lab-admin/dashboard'],['Tests','/lab-admin/tests'],['Bookings','/lab-admin/bookings'],['Reports','/lab-admin/reports']];
const API = 'http://localhost:5000/api';

export default function LabAdminReports() {
  const { portalUser, portalToken, portalLogout } = usePortalAuth();
  const location = useLocation();
  const preselectedBookingId = location.state?.bookingId || '';
  const [bookingId, setBookingId] = useState(preselectedBookingId);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !bookingId) { setError('Booking ID and report file are required'); return; }
    setUploading(true); setError(''); setSuccess(false);
    try {
      const fd = new FormData();
      fd.append('report', file);
      const res = await fetch(`${API}/lab-admin/reports/${bookingId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${portalToken}` },
        body: fd
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setSuccess(true); setFile(null); setBookingId('');
    } catch(err) { setError(err.message); }
    finally { setUploading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <div style={{ background:'linear-gradient(135deg, #4c1d95, #7c3aed)', padding:'1.5rem 2rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}><FlaskConical size={28} color="white" /><div><h1 style={{ color:'white', margin:0, fontSize:'1.3rem', fontWeight:800 }}>{portalUser?.entityName}</h1><p style={{ color:'rgba(255,255,255,0.7)', margin:0, fontSize:'0.85rem' }}>Lab Admin</p></div></div>
        <button onClick={portalLogout} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.15)', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background:'white', borderBottom:'1px solid #e2e8f0', padding:'0 2rem', display:'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding:'1rem 1.25rem', color: window.location.pathname===path ? '#7c3aed' : '#64748b', fontWeight: window.location.pathname===path ? 700 : 500, borderBottom: window.location.pathname===path ? '2px solid #7c3aed' : '2px solid transparent', textDecoration:'none', fontSize:'0.9rem' }}>{label}</Link>))}
      </div>

      <div style={{ padding:'2rem', maxWidth:600, margin:'0 auto' }}>
        <h2 style={{ color:'#1e293b', margin:'0 0 1.5rem 0', fontSize:'1.5rem', fontWeight:800 }}>Upload Lab Report</h2>

        <div style={{ background:'white', borderRadius:'20px', padding:'2rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
          {success && (
            <div style={{ background:'#f0fdf4', color:'#16a34a', padding:'1rem', borderRadius:'12px', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.75rem', fontWeight:600 }}>
              <CheckCircle size={20} /> Report uploaded successfully! Patient has been notified.
            </div>
          )}
          {error && <div style={{ background:'#fef2f2', color:'#dc2626', padding:'0.875rem', borderRadius:'10px', marginBottom:'1.5rem', fontSize:'0.875rem' }}>{error}</div>}

          <form onSubmit={handleUpload} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            <div>
              <label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Booking ID</label>
              <input value={bookingId} onChange={e => setBookingId(e.target.value)} placeholder="Enter booking ID (from Bookings page)" style={{ width:'100%', padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', boxSizing:'border-box' }} />
              <p style={{ color:'#94a3b8', fontSize:'0.8rem', margin:'0.4rem 0 0 0' }}>You can copy the booking ID from the Bookings tab</p>
            </div>

            <div>
              <label style={{ display:'block', color:'#475569', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Report File (PDF or Image)</label>
              <div style={{ border:'2px dashed #e2e8f0', borderRadius:'12px', padding:'2rem', textAlign:'center', cursor:'pointer', background: file ? '#f0fdf4' : '#f8fafc' }} onClick={() => document.getElementById('reportInput').click()}>
                {file ? (
                  <div style={{ color:'#16a34a' }}>
                    <CheckCircle size={32} style={{ margin:'0 auto 0.5rem' }} />
                    <div style={{ fontWeight:600 }}>{file.name}</div>
                    <div style={{ fontSize:'0.82rem', color:'#64748b' }}>{(file.size/1024).toFixed(1)} KB</div>
                  </div>
                ) : (
                  <div style={{ color:'#94a3b8' }}>
                    <Upload size={32} style={{ margin:'0 auto 0.5rem' }} />
                    <div style={{ fontWeight:600 }}>Click to select report file</div>
                    <div style={{ fontSize:'0.82rem' }}>PDF, JPG, PNG (max 20MB)</div>
                  </div>
                )}
                <input id="reportInput" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files[0])} style={{ display:'none' }} />
              </div>
            </div>

            <button type="submit" disabled={uploading || !file || !bookingId} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.875rem', background: (uploading || !file || !bookingId) ? '#e2e8f0' : '#7c3aed', color: (uploading || !file || !bookingId) ? '#94a3b8' : 'white', border:'none', borderRadius:'10px', cursor: (uploading || !file || !bookingId) ? 'not-allowed' : 'pointer', fontWeight:700, fontSize:'0.95rem' }}>
              <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload Report & Notify Patient'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
