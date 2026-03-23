import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShieldCheck, LogOut, Plus, Edit2, Trash2, X, Save, MessageCircle } from 'lucide-react';

const NAV = [['Dashboard','/admin/dashboard'],['Accounts','/admin/accounts'],['Payments','/admin/payments'],['QR Settings','/admin/qr-settings'],['Chatbot','/admin/chatbot'],['Users','/admin/users']];
const blank = { keywords:'', question:'', answer:'', quickReplies:'', sortOrder:0, isActive:true };

export default function SuperAdminChatbot() {
  const { portalFetch, portalLogout } = usePortalAuth();
  const [faqs, setFaqs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => { portalFetch('/admin/chatbot-faqs').then(d => { if(d.success) setFaqs(d.faqs); }); };
  useEffect(load, []);

  const openAdd = () => { setEditId(null); setForm(blank); setShowModal(true); };
  const openEdit = (f) => { setEditId(f.id); setForm({ keywords:f.keywords, question:f.question, answer:f.answer, quickReplies:f.quickReplies||'', sortOrder:f.sortOrder, isActive:f.isActive }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    const url = editId ? `/admin/chatbot-faqs/${editId}` : '/admin/chatbot-faqs';
    await portalFetch(url, { method: editId?'PUT':'POST', body: JSON.stringify(form) });
    setShowModal(false); load(); setSaving(false);
  };

  const handleDelete = async (id) => {
    if(!confirm('Delete this FAQ?')) return;
    await portalFetch(`/admin/chatbot-faqs/${id}`, { method:'DELETE' });
    load();
  };

  const filtered = faqs.filter(f => f.question.toLowerCase().includes(search.toLowerCase()) || f.keywords.toLowerCase().includes(search.toLowerCase()));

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
          <div>
            <h2 style={{ color:'#1e293b', margin:0, fontSize:'1.5rem', fontWeight:800 }}>Cura Chatbot Knowledge Base</h2>
            <p style={{ color:'#64748b', margin:'0.3rem 0 0 0', fontSize:'0.875rem' }}>{faqs.length} FAQ entries</p>
          </div>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search FAQs..." style={{ padding:'0.6rem 1rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', width:200 }} />
            <button onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'#dc2626', color:'white', border:'none', padding:'0.6rem 1.25rem', borderRadius:'8px', cursor:'pointer', fontWeight:600 }}><Plus size={16} /> Add FAQ</button>
          </div>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {filtered.map(f => (
            <div key={f.id} style={{ background:'white', borderRadius:'12px', padding:'1.25rem 1.5rem', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9', display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'1rem' }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'0.4rem' }}>
                  <MessageCircle size={16} color="#64748b" />
                  <span style={{ fontWeight:700, color:'#1e293b' }}>{f.question}</span>
                  {!f.isActive && <span style={{ padding:'0.15rem 0.5rem', background:'#fef2f2', color:'#dc2626', borderRadius:'4px', fontSize:'0.72rem', fontWeight:600 }}>INACTIVE</span>}
                </div>
                <p style={{ color:'#64748b', fontSize:'0.85rem', margin:'0 0 0.5rem 0' }}>{f.answer.substring(0,100)}...</p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                  {f.keywords.split(',').slice(0,5).map(k => (<span key={k} style={{ padding:'0.15rem 0.5rem', background:'#f0fdf4', color:'#16a34a', borderRadius:'20px', fontSize:'0.72rem' }}>{k.trim()}</span>))}
                </div>
              </div>
              <div style={{ display:'flex', gap:'0.4rem', flexShrink:0 }}>
                <button onClick={() => openEdit(f)} style={{ padding:'0.45rem 0.75rem', background:'#eff6ff', color:'#2563eb', border:'none', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.8rem', fontWeight:600 }}><Edit2 size={12} />Edit</button>
                <button onClick={() => handleDelete(f.id)} style={{ padding:'0.45rem 0.75rem', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.3rem', fontSize:'0.8rem', fontWeight:600 }}><Trash2 size={12} />Del</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'1rem' }}>
          <div style={{ background:'white', borderRadius:'20px', padding:'2rem', width:'100%', maxWidth:560, maxHeight:'90vh', overflowY:'auto' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
              <h3 style={{ margin:0, fontWeight:800 }}>{editId ? 'Edit FAQ' : 'Add FAQ'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <input required value={form.keywords} onChange={e => setForm(f=>({...f, keywords:e.target.value}))} placeholder="Keywords: book,appointment,doctor" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <input required value={form.question} onChange={e => setForm(f=>({...f, question:e.target.value}))} placeholder="Question" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <textarea required value={form.answer} onChange={e => setForm(f=>({...f, answer:e.target.value}))} rows={5} placeholder="Answer" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', resize:'vertical' }} />
              <input value={form.quickReplies} onChange={e => setForm(f=>({...f, quickReplies:e.target.value}))} placeholder="Quick replies: Find Doctors,My Appointments" style={{ padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
              <div style={{ display:'flex', gap:'1rem' }}>
                <input type="number" value={form.sortOrder} onChange={e => setForm(f=>({...f, sortOrder:parseInt(e.target.value)||0}))} placeholder="Sort order" style={{ flex:1, padding:'0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem' }} />
                <label style={{ flex:1, display:'flex', alignItems:'center', gap:'0.5rem', cursor:'pointer' }}>
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm(f=>({...f, isActive: e.target.checked}))} />
                  <span style={{ color:'#475569', fontWeight:600, fontSize:'0.875rem' }}>Active</span>
                </label>
              </div>
              <div style={{ display:'flex', gap:'1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex:1, padding:'0.75rem', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'10px', cursor:'pointer', fontWeight:600, color:'#64748b' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', padding:'0.75rem', background:'#dc2626', color:'white', border:'none', borderRadius:'10px', cursor:saving?'not-allowed':'pointer', fontWeight:700 }}>
                  <Save size={15} /> {saving ? 'Saving...' : editId ? 'Update' : 'Add FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
