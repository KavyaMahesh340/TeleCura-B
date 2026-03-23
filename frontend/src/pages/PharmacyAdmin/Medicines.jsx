import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Plus, Edit2, Trash2, X, Save, Pill, LogOut, Package } from 'lucide-react';

const NAV = [['Dashboard', '/pharmacy-admin/dashboard'],['Medicines', '/pharmacy-admin/medicines'],['Orders', '/pharmacy-admin/orders'],['Profile', '/pharmacy-admin/profile']];
const blank = { name: '', brand: '', price: '', category: 'Pain Relief', prescription: false, description: '', dosage: '', stock: '' };
const CATEGORIES = ['Pain Relief','Antibiotics','Allergy','Gastric','Vitamins','Diabetes','Cardiac','Hormones','Skin Care','Other'];

export default function PharmacyAdminMedicines() {
  const { portalUser, portalFetch, portalLogout } = usePortalAuth();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () => { portalFetch('/pharmacy-admin/medicines').then(d => { if (d.success) setMeds(d.medicines); setLoading(false); }); };
  useEffect(load, []);

  const openAdd = () => { setEditId(null); setForm(blank); setError(''); setShowModal(true); };
  const openEdit = (m) => { setEditId(m.id); setForm({ name: m.name, brand: m.brand, price: m.price, category: m.category, prescription: m.prescription, description: m.description || '', dosage: m.dosage || '', stock: m.stock }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const url = editId ? `/pharmacy-admin/medicines/${editId}` : '/pharmacy-admin/medicines';
      const d = await portalFetch(url, { method: editId ? 'PUT' : 'POST', body: JSON.stringify({ ...form, prescription: String(form.prescription) }) });
      if (!d.success) throw new Error(d.message);
      setShowModal(false); load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this medicine?')) return;
    await portalFetch(`/pharmacy-admin/medicines/${id}`, { method: 'DELETE' });
    load();
  };

  const filtered = meds.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.brand.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #14532d, #16a34a)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Pill size={28} color="white" /><div><h1 style={{ color: 'white', margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>{portalUser?.entityName}</h1><p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.85rem' }}>Pharmacy Admin Portal</p></div></div>
        <button onClick={portalLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding: '1rem 1.25rem', color: window.location.pathname === path ? '#16a34a' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #16a34a' : '2px solid transparent', textDecoration: 'none', fontSize: '0.9rem' }}>{label}</Link>))}
      </div>

      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ color: '#1e293b', margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Medicine Catalog</h2>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicines..." style={{ padding: '0.6rem 1rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', width: 200 }} />
            <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#16a34a', color: 'white', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
              <Plus size={16} /> Add Medicine
            </button>
          </div>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading...</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
            {filtered.map(m => (
              <div key={m.id} style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1e293b' }}>{m.name}</div>
                    <div style={{ color: '#64748b', fontSize: '0.82rem' }}>{m.brand}</div>
                  </div>
                  <span style={{ padding: '0.25rem 0.6rem', borderRadius: '20px', background: m.prescription ? '#fef2f2' : '#f0fdf4', color: m.prescription ? '#dc2626' : '#16a34a', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>
                    {m.prescription ? 'Rx' : 'OTC'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: '#f0fdf4', color: '#16a34a', fontSize: '0.75rem' }}>{m.category}</span>
                  <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: '#eff6ff', color: '#2563eb', fontSize: '0.75rem' }}>Stock: {m.stock}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '1.1rem' }}>₹{m.price}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button onClick={() => openEdit(m)} style={{ padding: '0.45rem 0.75rem', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 600 }}><Edit2 size={12} />Edit</button>
                    <button onClick={() => handleDelete(m.id)} style={{ padding: '0.45rem 0.75rem', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 600 }}><Trash2 size={12} />Del</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: '#1e293b', fontWeight: 800 }}>{editId ? 'Edit Medicine' : 'Add Medicine'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Medicine Name" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              <input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="Brand Name" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <input required type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="Price (₹)" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
                <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="Stock qty" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              </div>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} placeholder="Dosage instructions" style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} />
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Description (optional)" rows={3} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', resize: 'vertical' }} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.prescription} onChange={e => setForm(f => ({ ...f, prescription: e.target.checked }))} />
                <span style={{ color: '#475569', fontSize: '0.9rem' }}>Requires Prescription</span>
              </label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: '#16a34a', color: 'white', border: 'none', borderRadius: '10px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700 }}>
                  <Save size={15} /> {saving ? 'Saving...' : editId ? 'Update' : 'Add Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
