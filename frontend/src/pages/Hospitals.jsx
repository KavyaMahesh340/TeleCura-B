import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { MapPin, Phone, Star, Users, Search, Building2, Navigation, MessageCircle, ExternalLink } from 'lucide-react';

export default function Hospitals() {
  const { t } = useLanguage();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/hospitals').then(d => setHospitals(d.hospitals || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = hospitals.filter(h =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.city.toLowerCase().includes(search.toLowerCase())
  );

  const openMaps = (h) => {
    const query = encodeURIComponent(`${h.name}, ${h.address}, ${h.city}`);
    window.open(`https://maps.google.com/?q=${query}`, '_blank');
  };

  const openWhatsApp = (phone, name) => {
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    const msg = encodeURIComponent(`Hello ${name}, I would like to enquire about your services.`);
    window.open(`https://wa.me/91${cleaned}?text=${msg}`, '_blank');
  };

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>{t('hosp.title')}</h1>
        <p>Discover top-rated hospitals across India — navigate, call, or chat instantly</p>
      </div>

      <div className="search-bar" style={{ maxWidth: 500, marginBottom: '2rem' }}>
        <Search size={16} color="var(--gray-400)" />
        <input placeholder="Search by hospital name or city..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-auto">
        {filtered.map((h, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(212,175,55,0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>

            {/* Image Banner */}
            {h.image && (
              <div style={{ margin: '-1rem -1rem 0.5rem -1rem', borderRadius: '12px 12px 0 0', overflow: 'hidden', height: 140 }}>
                <img src={h.image} alt={h.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.currentTarget.style.display = 'none'} />
              </div>
            )}

            {/* Header */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(27,46,75,0.9))', border: '1px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Building2 size={22} color="#D4AF37" />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ color: 'white', marginBottom: '0.25rem', lineHeight: 1.25 }}>{h.name}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                  <MapPin size={12} /> {h.address}, {h.city}
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600 }}>
                <Star size={13} fill="#D4AF37" /> {h.rating}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
                <Users size={12} /> {h._count?.doctors || 0} Doctors
              </div>
              <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>🛏 {h.beds} Beds</div>
            </div>

            {/* Specialties */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {h.specialties.split(',').slice(0, 3).map((s, j) => (
                <span key={j} style={{ padding: '0.2rem 0.6rem', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: '100px', color: '#D4AF37', fontSize: '0.72rem', fontWeight: 600 }}>{s.trim()}</span>
              ))}
            </div>

            {/* Phone */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
              <Phone size={12} />
              <a href={`tel:${h.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{h.phone}</a>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: 'auto' }}>
              <button onClick={() => openMaps(h)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.22)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}>
                <Navigation size={14} /> Navigate
              </button>
              <button onClick={() => openWhatsApp(h.phone, h.name)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem', borderRadius: 10, background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)', color: '#25D366', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,211,102,0.22)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,211,102,0.12)'}>
                <MessageCircle size={14} /> WhatsApp
              </button>
            </div>
            <Link to={`/appointments/book?hospitalId=${h.id}`} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
              <ExternalLink size={14} /> {t('doc.bookAppt')}
            </Link>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          <Building2 size={48} />
          <p>No hospitals found for "{search}"</p>
        </div>
      )}
    </div>
  );
}
