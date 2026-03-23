import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { Star, Building2, DollarSign, Award, Clock, User, ArrowLeft } from 'lucide-react';

export default function DoctorDetail() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(d => setDoctor(d.doctor)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;
  if (!doctor) return <div className="page-content empty-state"><p>Doctor not found</p></div>;

  return (
    <div className="page-content">
      <Link to="/doctors" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-400)', marginBottom: '1.5rem', fontSize: '0.88rem', textDecoration: 'none' }}>
        <ArrowLeft size={16} /> Back to Doctors
      </Link>

      <div className="card" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg,#1B2E4B,#243a5e)', border: '3px solid rgba(212,175,55,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#D4AF37', fontSize: '2.2rem', flexShrink: 0 }}>
          {doctor.user?.name?.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ color: 'white', marginBottom: '0.3rem' }}>{doctor.user?.name}</h2>
          <div style={{ color: '#D4AF37', fontWeight: 600, marginBottom: '0.5rem' }}>{doctor.specialty}</div>
          <div style={{ color: 'var(--gray-400)', fontSize: '0.88rem', marginBottom: '1rem' }}>{doctor.qualification}</div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#D4AF37' }}>
              <Star size={16} fill="#D4AF37" /> <span style={{ fontWeight: 700 }}>{doctor.rating}</span>
              <span style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>({doctor.totalReviews} reviews)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: 700 }}>
              <DollarSign size={15} /> ₹{doctor.fee} per visit
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gray-400)', fontSize: '0.88rem' }}>
              <Award size={15} color="#D4AF37" /> {doctor.experience}+ years experience
            </div>
          </div>
        </div>
        <Link to={`/appointments/book?doctorId=${doctor.id}`} className="btn btn-primary btn-lg">Book Appointment</Link>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h4 style={{ color: 'white', marginBottom: '1rem' }}>About</h4>
          <p style={{ color: 'var(--gray-300)', lineHeight: 1.7 }}>{doctor.bio || 'Experienced specialist dedicated to providing excellent patient care.'}</p>
          <div className="divider" />
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Building2 size={16} color="#D4AF37" />
            <div>
              <div style={{ color: 'white', fontWeight: 600 }}>{doctor.hospital?.name}</div>
              <div style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>{doctor.hospital?.address}, {doctor.hospital?.city}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 style={{ color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={16} color="#D4AF37" /> Available Slots
          </h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {JSON.parse(doctor.availableSlots || '[]').map(slot => (
              <span key={slot} style={{ padding: '0.35rem 0.8rem', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: 8, color: '#D4AF37', fontSize: '0.82rem', fontWeight: 600 }}>{slot}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
