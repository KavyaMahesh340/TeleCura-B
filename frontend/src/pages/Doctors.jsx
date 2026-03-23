import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { Star, Search, Stethoscope, Building2, DollarSign } from 'lucide-react';

const SPECIALTIES = ['All', 'Cardiologist', 'Neurologist', 'Dermatologist', 'Pediatrician', 'Gynecologist', 'Orthopedic'];

export default function Doctors() {
  const { t } = useLanguage();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');

  useEffect(() => {
    api.get('/doctors').then(d => setDoctors(d.doctors || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter(d => {
    const matchSearch = d.user?.name?.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase());
    const matchSpecialty = specialty === 'All' || d.specialty === specialty;
    return matchSearch && matchSpecialty;
  });

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>{t('doc.title')}</h1>
        <p>Choose from our network of experienced specialists</p>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 240 }}>
          <Search size={16} color="var(--gray-400)" />
          <input placeholder={t('doc.search')} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {SPECIALTIES.map(s => (
            <button key={s} onClick={() => setSpecialty(s)} style={{
              padding: '0.5rem 1rem', borderRadius: '100px', fontSize: '0.82rem', fontWeight: 600, border: 'none', cursor: 'pointer',
              background: specialty === s ? 'linear-gradient(135deg,#D4AF37,#F0C040)' : 'rgba(27,46,75,0.6)',
              color: specialty === s ? '#0A1628' : 'var(--gray-400)',
              border: specialty === s ? 'none' : '1px solid rgba(255,255,255,0.08)'
            }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-auto">
        {filtered.map((doc, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Avatar + Name */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg,#1B2E4B,#243a5e)', border: '2px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#D4AF37', fontSize: '1.2rem', flexShrink: 0 }}>
                {doc.user?.name?.charAt(0)}
              </div>
              <div>
                <h4 style={{ color: 'white', marginBottom: '0.15rem' }}>{doc.user?.name}</h4>
                <span style={{ color: '#D4AF37', fontSize: '0.82rem', fontWeight: 600 }}>{doc.specialty}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--gray-400)' }}>{doc.qualification} • {doc.experience} years exp.</div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.82rem' }}>
              <Building2 size={13} /> {doc.hospital?.name}, {doc.hospital?.city}
            </div>

            {doc.bio && <p style={{ color: 'var(--gray-400)', fontSize: '0.82rem', lineHeight: 1.5 }}>{doc.bio}</p>}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#D4AF37' }}>
                <Star size={13} fill="#D4AF37" /> <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{doc.rating}</span>
                <span style={{ color: 'var(--gray-500)', fontSize: '0.78rem' }}>({doc.totalReviews})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#10b981', fontWeight: 700, fontSize: '0.9rem' }}>
                <DollarSign size={13} /> ₹{doc.fee}
              </div>
            </div>

            <Link to={`/appointments/book?doctorId=${doc.id}`} className="btn btn-primary btn-sm btn-full">
              {t('doc.bookAppt')}
            </Link>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <Stethoscope size={48} />
          <p>{t('doc.noResults')}</p>
        </div>
      )}
    </div>
  );
}
