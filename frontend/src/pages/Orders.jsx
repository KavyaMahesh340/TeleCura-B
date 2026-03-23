import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Package, CheckCircle, Truck, Clock } from 'lucide-react';

const STATUS_STEPS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

function OrderTimeline({ status }) {
  const idx = STATUS_STEPS.indexOf(status);
  return (
    <div style={{ display: 'flex', gap: '0', alignItems: 'center', margin: '0.75rem 0' }}>
      {STATUS_STEPS.map((s, i) => (
        <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            {i > 0 && <div style={{ flex: 1, height: 2, background: i <= idx ? '#D4AF37' : 'rgba(255,255,255,0.1)' }} />}
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: i <= idx ? '#D4AF37' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {i <= idx ? <CheckCircle size={13} color="#0A1628" /> : <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />}
            </div>
            {i < STATUS_STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < idx ? '#D4AF37' : 'rgba(255,255,255,0.1)' }} />}
          </div>
          <div style={{ fontSize: '0.68rem', color: i <= idx ? '#D4AF37' : 'var(--gray-500)', fontWeight: 600, marginTop: '0.4rem', textAlign: 'center' }}>{s}</div>
        </div>
      ))}
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(d => setOrders(d.orders || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>My Orders</h1>
          <p>Track your medicine delivery status</p>
        </div>
        <Link to="/pharmacy" className="btn btn-primary btn-sm">+ New Order</Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={56} />
          <p style={{ marginTop: '1rem', fontSize: '1rem' }}>No medicine orders yet</p>
          <Link to="/pharmacy" className="btn btn-primary btn-sm" style={{ marginTop: '1.25rem' }}>Browse Pharmacy</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order, i) => (
            <div key={i} className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h5 style={{ color: 'white' }}>Order #{order.id.slice(0, 8).toUpperCase()}</h5>
                  <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem', marginTop: '0.2rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {order.paymentMethod}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#D4AF37', fontWeight: 800, fontSize: '1.05rem' }}>₹{order.total.toFixed(0)}</div>
                  <div style={{ color: 'var(--gray-400)', fontSize: '0.78rem' }}>{order.items.reduce((s, i) => s + i.quantity, 0)} items</div>
                </div>
              </div>

              <OrderTimeline status={order.status} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem', padding: '0.875rem', background: 'rgba(10,22,40,0.4)', borderRadius: 10 }}>
                {order.items.map((item, j) => (
                  <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>{item.medicine?.name} <span style={{ color: 'var(--gray-500)' }}>× {item.quantity}</span></span>
                    <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>₹{(item.price * item.quantity).toFixed(0)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
                <Truck size={14} /> Deliver to: {order.deliveryAddress}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
