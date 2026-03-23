import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { ShoppingBag, LogOut, Pill, ChevronRight } from 'lucide-react';

const NAV = [['Dashboard', '/pharmacy-admin/dashboard'],['Medicines', '/pharmacy-admin/medicines'],['Orders', '/pharmacy-admin/orders'],['Profile', '/pharmacy-admin/profile']];
const STATUS_STEPS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const STATUS_COLOR = { PENDING: '#d97706', PROCESSING: '#2563eb', SHIPPED: '#7c3aed', DELIVERED: '#16a34a', CANCELLED: '#dc2626' };

export default function PharmacyAdminOrders() {
  const { portalFetch, portalUser, portalLogout } = usePortalAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (s = '') => { setLoading(true); portalFetch(`/pharmacy-admin/orders${s ? `?status=${s}` : ''}`).then(d => { if (d.success) setOrders(d.orders); setLoading(false); }); };
  useEffect(load, []);

  const nextStatus = (s) => STATUS_STEPS[STATUS_STEPS.indexOf(s) + 1] || null;
  const advance = async (id, currentStatus) => {
    const ns = nextStatus(currentStatus);
    if (!ns) return;
    await portalFetch(`/pharmacy-admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status: ns }) });
    load(filter);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <div style={{ background: 'linear-gradient(135deg, #14532d, #16a34a)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Pill size={28} color="white" /><div><h1 style={{ color: 'white', margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>{portalUser?.entityName}</h1><p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.85rem' }}>Pharmacy Admin</p></div></div>
        <button onClick={portalLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}><LogOut size={14} /> Logout</button>
      </div>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 2rem', display: 'flex' }}>
        {NAV.map(([label, path]) => (<Link key={path} to={path} style={{ padding: '1rem 1.25rem', color: window.location.pathname === path ? '#16a34a' : '#64748b', fontWeight: window.location.pathname === path ? 700 : 500, borderBottom: window.location.pathname === path ? '2px solid #16a34a' : '2px solid transparent', textDecoration: 'none', fontSize: '0.9rem' }}>{label}</Link>))}
      </div>
      <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ color: '#1e293b', margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>Orders</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['', ...STATUS_STEPS, 'CANCELLED'].map(s => (
              <button key={s} onClick={() => { setFilter(s); load(s); }} style={{ padding: '0.4rem 0.875rem', border: `1.5px solid ${filter === s ? '#16a34a' : '#e2e8f0'}`, background: filter === s ? '#f0fdf4' : 'white', color: filter === s ? '#16a34a' : '#64748b', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: filter === s ? 700 : 400 }}>
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>
        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading...</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {orders.length === 0 && <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>No orders found</div>}
            {orders.map(o => {
              const ns = nextStatus(o.status);
              return (
                <div key={o.id} style={{ background: 'white', borderRadius: '12px', padding: '1.25rem 1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <ShoppingBag size={18} color="#16a34a" />
                        <span style={{ fontWeight: 700, color: '#1e293b' }}>{o.patient?.name}</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>#{o.id.slice(-6).toUpperCase()}</span>
                      </div>
                      <div style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.5rem' }}>📍 {o.deliveryAddress}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {o.items?.map(item => (
                          <span key={item.id} style={{ padding: '0.2rem 0.5rem', background: '#f0fdf4', color: '#16a34a', borderRadius: '6px', fontSize: '0.75rem' }}>
                            {item.medicine?.name} × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '1.1rem', marginBottom: '0.5rem' }}>₹{o.total}</div>
                      <span style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', background: STATUS_COLOR[o.status] + '20', color: STATUS_COLOR[o.status], fontSize: '0.8rem', fontWeight: 700 }}>{o.status}</span>
                      {ns && (
                        <button onClick={() => advance(o.id, o.status)} style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.875rem', background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                          → {ns} <ChevronRight size={12} />
                        </button>
                      )}
                    </div>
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
