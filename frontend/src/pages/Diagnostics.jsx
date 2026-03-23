import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { FlaskConical, Search, MapPin, Star, Clock, Home, CheckCircle, Navigation, MessageCircle, Phone } from 'lucide-react';

export default function Diagnostics() {
  const { t } = useLanguage();
  const [centers, setCenters] = useState([]);
  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tests');
  const [search, setSearch] = useState('');
  const [showBook, setShowBook] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [bookForm, setBookForm] = useState({ date: '', time: '', homeCollection: false, address: '' });
  const [bookError, setBookError] = useState('');
  const [bookSuccess, setBookSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const timeSlots = ['07:00','07:30','08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30'];
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([api.get('/diagnostics/centers'), api.get('/diagnostics/tests'), api.get('/diagnostics/bookings')])
      .then(([c, t, b]) => { setCenters(c.centers || []); setTests(t.tests || []); setBookings(b.bookings || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filteredTests = tests.filter(test => test.name.toLowerCase().includes(search.toLowerCase()) || test.category.toLowerCase().includes(search.toLowerCase()));

  const openBook = (test) => {
    setSelectedTest(test);
    setShowBook(true);
    setBookForm({ date: '', time: '', homeCollection: false, address: '', centerId: test.centerId });
    setBookError('');
    setBookSuccess('');
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookForm.date || !bookForm.time) return setBookError('Date and time are required');
    setSubmitting(true); setBookError('');
    try {
      const result = await api.post('/diagnostics/book', {
        testId: selectedTest.id,
        centerId: selectedTest.centerId,
        date: bookForm.date,
        time: bookForm.time,
        homeCollection: bookForm.homeCollection,
        address: bookForm.address
      });
      setBookSuccess('Lab test booked successfully!');
      const bookingId = result.booking?.id || result.id || '';
      setTimeout(() => {
        setShowBook(false);
        navigate(`/payment?type=LAB_BOOKING&ref=${bookingId}&amount=${selectedTest.price}`);
      }, 1500);
    } catch (err) { setBookError(err.message || 'Booking failed'); }
    finally { setSubmitting(false); }
  };

  const openMaps = (c) => {
    const query = encodeURIComponent(`${c.name}, ${c.address}, ${c.city}`);
    window.open(`https://maps.google.com/?q=${query}`, '_blank');
  };

  const openWhatsApp = (phone, name) => {
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    const msg = encodeURIComponent(`Hello ${name}, I would like to book a lab test.`);
    window.open(`https://wa.me/91${cleaned}?text=${msg}`, '_blank');
  };

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>{t('diag.title')}</h1>
        <p>Book lab tests at Bonzer Labs and partner centers — navigate, chat, or walk-in</p>
      </div>

      <div className="tabs" style={{ maxWidth: 420 }}>
        {['tests', 'centers', 'my bookings'].map(tab => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>{tab}</button>
        ))}
      </div>

      {activeTab === 'tests' && (
        <>
          <div className="search-bar" style={{ maxWidth: 480, marginBottom: '1.5rem' }}>
            <Search size={16} color="var(--gray-400)" />
            <input placeholder="Search tests by name or category..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="grid grid-auto">
            {filteredTests.map((test, i) => (
              <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 11, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FlaskConical size={20} color="#3b82f6" />
                  </div>
                  <div>
                    <h5 style={{ color: 'white', lineHeight: 1.3 }}>{test.name}</h5>
                    <span style={{ fontSize: '0.75rem', color: '#D4AF37', fontWeight: 600, background: 'rgba(212,175,55,0.08)', padding: '0.15rem 0.5rem', borderRadius: '100px' }}>{test.category}</span>
                  </div>
                </div>
                {test.description && <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem', lineHeight: 1.55 }}>{test.description}</p>}
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--gray-400)', fontSize: '0.8rem' }}><Clock size={12} /> {test.duration}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--gray-400)', fontSize: '0.8rem' }}><MapPin size={12} /> {test.center?.name}</span>
                </div>
                {test.preparation && <p style={{ color: '#f59e0b', fontSize: '0.78rem' }}>📋 {test.preparation}</p>}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                  <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.1rem' }}>₹{test.price}</span>
                  <button onClick={() => openBook(test)} className="btn btn-primary btn-sm">{t('diag.bookTest')}</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'centers' && (
        <div className="grid grid-auto">
          {centers.map((c, i) => (
            <div key={i} className="card" style={{ transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              {/* Image Banner */}
              {c.image && (
                <div style={{ margin: '-1rem -1rem 0.75rem -1rem', borderRadius: '12px 12px 0 0', overflow: 'hidden', height: 130 }}>
                  <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.currentTarget.style.display = 'none'} />
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ width: 52, height: 52, borderRadius: 13, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FlaskConical size={22} color="#3b82f6" />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: 'white', marginBottom: '0.2rem' }}>{c.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
                    <MapPin size={12} /> {c.address}, {c.city}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600 }}>
                  <Star size={13} fill="#D4AF37" /> {c.rating}
                </span>
                <span style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>⏰ {c.openTime} – {c.closeTime}</span>
              </div>

              {c.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.82rem', marginBottom: '1rem' }}>
                  <Phone size={12} />
                  <a href={`tel:${c.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{c.phone}</a>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button onClick={() => openMaps(c)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}>
                  <Navigation size={14} /> Navigate
                </button>
                {c.phone && (
                  <button onClick={() => openWhatsApp(c.phone, c.name)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)', color: '#25D366', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,211,102,0.22)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,211,102,0.12)'}>
                    <MessageCircle size={14} /> WhatsApp
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'my bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.length === 0 ? (
            <div className="empty-state">
              <FlaskConical size={48} />
              <p style={{ marginTop: '1rem' }}>{t('diag.noBookings')}</p>
            </div>
          ) : bookings.map((b, i) => (
            <div key={i} className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FlaskConical size={22} color="#3b82f6" />
              </div>
              <div style={{ flex: 1 }}>
                <h5 style={{ color: 'white' }}>{b.test?.name}</h5>
                <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {b.center?.name} • {b.date} at {b.time}
                </div>
                {b.homeCollection && <span style={{ color: '#10b981', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}><Home size={12} /> Home Collection</span>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${b.status === 'CONFIRMED' ? 'badge-confirmed' : 'badge-pending'}`}>{b.status}</span>
                <div style={{ color: '#10b981', fontWeight: 700, marginTop: '0.4rem' }}>₹{b.totalAmount}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Modal */}
      {showBook && (
        <div className="modal-overlay" onClick={() => setShowBook(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book: {selectedTest?.name}</h3>
              <button className="modal-close" onClick={() => setShowBook(false)}>✕</button>
            </div>
            {bookSuccess ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 1rem' }} />
                <h4 style={{ color: 'white' }}>Booking Confirmed!</h4>
                <p style={{ color: 'var(--gray-400)', marginTop: '0.5rem' }}>{bookSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div style={{ padding: '0.875rem', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 10 }}>
                  <div style={{ fontWeight: 600, color: 'white' }}>₹{selectedTest?.price}</div>
                  <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>Duration: {selectedTest?.duration}</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input type="date" min={today} value={bookForm.date} onChange={e => setBookForm(p => ({ ...p, date: e.target.value }))} className="form-input" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Slot *</label>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {timeSlots.map(t => (
                      <button key={t} type="button" onClick={() => setBookForm(p => ({ ...p, time: t }))} style={{
                        padding: '0.4rem 0.8rem', borderRadius: 7, fontSize: '0.83rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                        background: bookForm.time === t ? 'linear-gradient(135deg,#D4AF37,#F0C040)' : 'rgba(27,46,75,0.6)',
                        color: bookForm.time === t ? '#0A1628' : 'var(--gray-300)',
                        border: bookForm.time === t ? 'none' : '1px solid rgba(255,255,255,0.08)'
                      }}>{t}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input type="checkbox" id="homeCol" checked={bookForm.homeCollection} onChange={e => setBookForm(p => ({ ...p, homeCollection: e.target.checked }))} style={{ accentColor: '#D4AF37', width: 16, height: 16 }} />
                  <label htmlFor="homeCol" style={{ color: 'var(--gray-300)', fontSize: '0.88rem', cursor: 'pointer' }}>🏠 Home Sample Collection</label>
                </div>
                {bookForm.homeCollection && (
                  <div className="form-group">
                    <label className="form-label">Collection Address</label>
                    <input placeholder="Your full address" value={bookForm.address} onChange={e => setBookForm(p => ({ ...p, address: e.target.value }))} className="form-input" />
                  </div>
                )}
                {bookError && <div style={{ color: '#ef4444', fontSize: '0.85rem' }}>{bookError}</div>}
                <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
