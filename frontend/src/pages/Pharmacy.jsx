import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { ShoppingBag, Search, Plus, Minus, CheckCircle, Package, Navigation, MessageCircle, Star, MapPin, Clock, Store } from 'lucide-react';

export default function Pharmacy() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [orderForm, setOrderForm] = useState({ deliveryAddress: '', paymentMethod: 'COD' });
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('medicines');

  useEffect(() => {
    Promise.all([
      api.get('/medicines'),
      api.get('/medicines/meta/categories'),
      fetch('http://localhost:5000/api/pharmacy/stores').then(r => r.json())
    ])
      .then(([m, c, s]) => {
        setMedicines(m.medicines || []);
        setCategories(['All', ...(c.categories || [])]);
        setStores(s.stores || []);
      })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = medicines.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.brand.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || m.category === category;
    return matchSearch && matchCat;
  });

  const addToCart = (med) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === med.id);
      if (existing) return prev.map(c => c.id === med.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...med, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!orderForm.deliveryAddress) return;
    setOrdering(true);
    try {
      const result = await api.post('/orders', {
        items: cart.map(c => ({ medicineId: c.id, quantity: c.qty })),
        deliveryAddress: orderForm.deliveryAddress,
        paymentMethod: orderForm.paymentMethod
      });
      const orderId = result.order?.id || result.id || '';
      if (orderForm.paymentMethod === 'ONLINE') {
        // Redirect to payment page for online payment
        setShowCart(false);
        setCart([]);
        navigate(`/payment?type=ORDER&ref=${orderId}&amount=${total.toFixed(0)}`);
      } else {
        setOrderSuccess(true);
        setCart([]);
      }
    } catch (err) { alert(err.message); }
    finally { setOrdering(false); }
  };

  const openMaps = (s) => {
    const query = encodeURIComponent(`${s.name}, ${s.address}, ${s.city}`);
    window.open(`https://maps.google.com/?q=${query}`, '_blank');
  };

  const openWhatsApp = (phone, name) => {
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    const msg = encodeURIComponent(`Hello ${name}, I would like to enquire about medicines and delivery.`);
    window.open(`https://wa.me/91${cleaned}?text=${msg}`, '_blank');
  };

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>{t('pharma.title')}</h1>
          <p>Order medicines or find nearby pharmacy stores</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/pharmacy/orders" className="btn btn-ghost btn-sm"><Package size={15} /> My Orders</Link>
          <button onClick={() => setShowCart(true)} className="btn btn-primary btn-sm" style={{ position: 'relative' }}>
            <ShoppingBag size={15} /> Cart
            {cartCount > 0 && <span style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#D4AF37', color: '#0A1628', fontSize: '0.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ maxWidth: 340, marginBottom: '1.5rem' }}>
        {['medicines', 'stores'].map(tab => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>{tab}</button>
        ))}
      </div>

      {/* Medicines Tab */}
      {activeTab === 'medicines' && (
        <>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} color="var(--gray-400)" />
              <input placeholder={t('pharma.search')} value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {categories.map(c => (
                <button key={c} onClick={() => setCategory(c)} style={{
                  padding: '0.4rem 0.9rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                  background: category === c ? 'linear-gradient(135deg,#D4AF37,#F0C040)' : 'rgba(27,46,75,0.5)',
                  color: category === c ? '#0A1628' : 'var(--gray-400)',
                  border: category === c ? 'none' : '1px solid rgba(255,255,255,0.06)'
                }}>{c}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-auto">
            {filtered.map((med, i) => {
              const inCart = cart.find(c => c.id === med.id);
              return (
                <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', transition: 'transform 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = ''}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ color: 'white', lineHeight: 1.3 }}>{med.name}</h5>
                      <div style={{ color: '#D4AF37', fontSize: '0.8rem', marginTop: '0.15rem' }}>{med.brand}</div>
                    </div>
                    {med.prescription && <span className="badge badge-warning" style={{ flexShrink: 0 }}>Rx</span>}
                  </div>
                  <span style={{ display: 'inline-flex', padding: '0.2rem 0.6rem', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: '100px', color: '#D4AF37', fontSize: '0.72rem', fontWeight: 600, alignSelf: 'flex-start' }}>{med.category}</span>
                  {med.description && <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem', lineHeight: 1.5 }}>{med.description}</p>}
                  {med.dosage && <p style={{ color: 'var(--gray-500)', fontSize: '0.78rem' }}>Dosage: {med.dosage}</p>}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                    <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.05rem' }}>₹{med.price}</span>
                    {inCart ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button onClick={() => updateQty(med.id, -1)} style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={13} /></button>
                        <span style={{ fontWeight: 700, color: 'white', minWidth: '18px', textAlign: 'center' }}>{inCart.qty}</span>
                        <button onClick={() => updateQty(med.id, 1)} style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', color: '#D4AF37', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={13} /></button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(med)} className="btn btn-primary btn-sm">+ Add</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Stores Tab */}
      {activeTab === 'stores' && (
        <div className="grid grid-auto">
          {stores.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <Store size={48} />
              <p style={{ marginTop: '1rem' }}>No pharmacy stores available</p>
            </div>
          ) : stores.map((s, i) => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(16,185,129,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>

              {/* Image Banner */}
              {s.image && (
                <div style={{ margin: '-1rem -1rem 0 -1rem', borderRadius: '12px 12px 0 0', overflow: 'hidden', height: 130 }}>
                  <img src={s.image} alt={s.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.currentTarget.style.display = 'none'} />
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 52, height: 52, borderRadius: 13, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Store size={22} color="#10b981" />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: 'white', marginBottom: '0.25rem' }}>{s.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                    <MapPin size={12} /> {s.address}, {s.city}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600 }}>
                  <Star size={13} fill="#D4AF37" /> {s.rating}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
                  <Clock size={12} /> {s.openTime} – {s.closeTime}
                </span>
                {s.deliveryRadius && (
                  <span style={{ color: '#10b981', fontSize: '0.82rem', fontWeight: 600 }}>📦 {s.deliveryRadius} km delivery</span>
                )}
              </div>

              {s.phone && (
                <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>📞 <a href={`tel:${s.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{s.phone}</a></div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: 'auto' }}>
                <button onClick={() => openMaps(s)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}>
                  <Navigation size={14} /> Navigate
                </button>
                <button onClick={() => openWhatsApp(s.phone, s.name)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)', color: '#25D366', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,211,102,0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,211,102,0.12)'}>
                  <MessageCircle size={14} /> WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="modal-overlay" onClick={() => !ordering && setShowCart(false)}>
          <div className="modal-box" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🛒 Cart ({cartCount} items)</h3>
              <button className="modal-close" onClick={() => setShowCart(false)}>✕</button>
            </div>
            {orderSuccess ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <CheckCircle size={52} color="#10b981" style={{ margin: '0 auto 1rem' }} />
                <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>{t('pharma.orderPlaced')}</h4>
                <p style={{ color: 'var(--gray-400)' }}>Your medicines are on their way.</p>
                <Link to="/pharmacy/orders" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => { setShowCart(false); setOrderSuccess(false); }}>
                  Track Order
                </Link>
              </div>
            ) : cart.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={40} />
                <p style={{ marginTop: '0.75rem' }}>{t('pharma.emptyCart')}</p>
              </div>
            ) : (
              <form onSubmit={handleOrder} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cart.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(10,22,40,0.4)', borderRadius: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{item.name}</div>
                      <div style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>₹{item.price} × {item.qty}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button type="button" onClick={() => updateQty(item.id, -1)} style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={12} /></button>
                      <span style={{ fontWeight: 700, color: 'white', minWidth: 16, textAlign: 'center' }}>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', color: '#D4AF37', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={12} /></button>
                    </div>
                    <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.9rem', minWidth: 55, textAlign: 'right' }}>₹{(item.price * item.qty).toFixed(0)}</span>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.875rem', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: 10 }}>
                  <span style={{ fontWeight: 700, color: 'var(--gray-200)' }}>{t('pharma.total')}</span>
                  <span style={{ color: '#D4AF37', fontWeight: 800, fontSize: '1.1rem' }}>₹{total.toFixed(0)}</span>
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Address *</label>
                  <textarea required placeholder="Enter your full delivery address" value={orderForm.deliveryAddress} onChange={e => setOrderForm(p => ({ ...p, deliveryAddress: e.target.value }))} className="form-textarea" style={{ minHeight: 70 }} />
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {[{ val: 'COD', label: '💵 Cash on Delivery' }, { val: 'ONLINE', label: '💳 Online Payment' }].map(pm => (
                      <button key={pm.val} type="button" onClick={() => setOrderForm(p => ({ ...p, paymentMethod: pm.val }))} style={{
                        flex: 1, padding: '0.65rem', borderRadius: 10, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer',
                        background: orderForm.paymentMethod === pm.val ? 'rgba(212,175,55,0.12)' : 'rgba(27,46,75,0.4)',
                        color: orderForm.paymentMethod === pm.val ? '#D4AF37' : 'var(--gray-400)',
                        border: orderForm.paymentMethod === pm.val ? '1.5px solid rgba(212,175,55,0.4)' : '1.5px solid rgba(255,255,255,0.06)'
                      }}>{pm.label}</button>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={ordering} className="btn btn-primary btn-full btn-lg">
                  {ordering ? t('common.loading') : `${t('pharma.placeOrder')} • ₹${total.toFixed(0)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
