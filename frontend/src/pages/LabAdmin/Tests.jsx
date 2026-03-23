import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { FlaskConical, Plus, Edit2, Trash2, X, Save, LogOut } from 'lucide-react';

const NAV = [['Dashboard','/lab-admin/dashboard'],['Tests','/lab-admin/tests'],['Bookings','/lab-admin/bookings'],['Reports','/lab-admin/reports']];
const blank = { name:'', description:'', price:'', duration:'24 hours', category:'Blood', preparation:'' };
const CATS = ['Blood','Urine','Hormones','Organ Function','Diabetes','Imaging','Infection','Vitamins','Genetics','Other'];

export default function LabAdminTests() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => { portalFetch('/lab-admin/tests').then(d => { if (d.success) setTests(d.tests); setLoading(false); }); };
  useEffect(load, []);

  const openAdd = () => { setEditId(null); setForm(blank); setError(''); setShowModal(true); };
  const openEdit = (t) => { setEditId(t.id); setForm({ name:t.name, description:t.description||'', price:t.price, duration:t.duration, category:t.category, preparation:t.preparation||'' }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const url = editId ? `/lab-admin/tests/${editId}` : '/lab-admin/tests';
      const d = await portalFetch(url, { method: editId?'PUT':'POST', body: JSON.stringify(form) });
      if (!d.success) throw new Error(d.message);
      setShowModal(false); load();
    } catch(err) { setError(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this test?')) return;
    await portalFetch(`/lab-admin/tests/${id}`, { method:'DELETE' });
    load();
  };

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
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
          <h2 style={{ color:'#1e293b', margin:0, fontSize:'1.5rem', fontWeight:800 }}>Test Catalog</h2>
          <button onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'#7c3aed', color:'white', border:'none', padding:'0.75rem 1.25rem', borderRadius:'10px', cursor:'pointer', fontWeight:600 }}><Plus size={16} /> Add Test</button>
        </div>

        {loading ? <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>Loading...</div> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'1rem' }}>
            {tests.map(t => (
              <div key={t.id} style={{ background:'white', borderRadius:'14px', padding:'1.25rem', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9' }}>
                <div style={{ fontWeight:700, color:'#1e293b', marginBottom:'0.3rem' }}>{t.name}</div>
                <div style={{ color:'#64748b', fontSize:'0.82rem', marginBottom:'0.75rem' }}>{t.description}</div>
                <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.75rem' }}>
                  <span style={{ padding:'0.2rem 0.5rem', background:'#f5f3ff', color:'#7c3aed', borderRadius:'6px', fontSize:'0.75rem' }}>{t.category}</span>
                  <span style={{ padding:'0.2rem 0.5rem', background:'#f8fafc', color:'#64748b', borderRadius:'6px', fontSize:'0.75rem' }}>⏱ {t.duration}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontWeight:800, color:'#7c3aed', fontSize:'1.1rem' }}>₹{t.price}</span>
                  <div style={{ display:'flex', gap:'0.4rem' }}>
                    <button onClick={() => openEdit(t)} style={{ padding:'0.4rem 0.7rem', background:'#f5f3ff', color:'#7c3aed', border:'none', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.8rem', fontWeight:600 }}><Edit2 size={12} />Edit</button>
                    <button onClick={() => handleDelete(t.id)} style={{ padding:'0.4rem 0.7rem', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.8rem', fontWeight:600 }}><Trash2 size={12} />Del</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'1rem' }}>
          <div style={{ background:'white', borderRadius:'20px', padding:'2rem', width:'100%', maxWidth:500, maxHeight:'90vh', overflowY:'auto' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
              <h3 style={{ margin:0, color:'#1e293b', fontWeight:800 }}>{editId ? 'Edit Test' : 'Add Test'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            {error && <div style={{ background:'#fef2f2', color:'#dc2626', padding:'0.75rem', borderRadius:'8px', marginBottom:'1rem' }}>{error}</div>}
            <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <input required value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))} placeholder="Test Name" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <textarea value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))} placeholder="Description" rows={2} style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <input required type="number" value={form.price} onChange={e => setForm(f => ({...f, price:e.target.value}))} placeholder="Price (₹)" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
                <input value={form.duration} onChange={e => setForm(f => ({...f, duration:e.target.value}))} placeholder="Turnaround time" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              </div>
              <select value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))} style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }}>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea value={form.preparation} onChange={e => setForm(f => ({...f, preparation:e.target.value}))} placeholder="Preparation instructions" rows={2} style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <div style={{ display:'flex', gap:'1rem', marginTop:'0.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex:1, padding:'0.75rem', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'10px', cursor:'pointer', fontWeight:600, color:'#64748b' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.75rem', background:'#7c3aed', color:'white', border:'none', borderRadius:'10px', cursor:saving?'not-allowed':'pointer', fontWeight:700 }}>
                  <Save size={15} /> {saving ? 'Saving...' : editId ? 'Update' : 'Add Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
