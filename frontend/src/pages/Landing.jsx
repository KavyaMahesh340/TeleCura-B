import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { Calendar, FlaskConical, ShoppingBag, Video, Syringe, Building2, ArrowRight, Star, Shield, Clock } from 'lucide-react';

const features = [
  { icon: <Calendar size={24} />, title: 'Book Appointments', desc: 'Schedule with top doctors, hospitals & specialist clinics in seconds.', color: '#2563eb', bg: '#eff6ff' },
  { icon: <FlaskConical size={24} />, title: 'Lab Diagnostics', desc: 'Book tests at Bonzer Labs & partner centers. Home collection available.', color: '#7c3aed', bg: '#ede9fe' },
  { icon: <ShoppingBag size={24} />, title: 'Medicine Delivery', desc: 'Order prescriptions and OTC medicines delivered at your doorstep.', color: '#16a34a', bg: '#dcfce7' },
  { icon: <Video size={24} />, title: 'Video Consultation', desc: 'Consult qualified doctors online from the comfort of your home.', color: '#c49a2a', bg: '#fef3c7' },
  { icon: <Syringe size={24} />, title: 'Vaccination Tracker', desc: "Track your child's immunization schedule and get timely reminders.", color: '#dc2626', bg: '#fee2e2' },
  { icon: <Building2 size={24} />, title: 'Hospital Network', desc: 'Find the best hospitals near you with real-time bed availability.', color: '#0891b2', bg: '#cffafe' },
];

const stats = [
  { value: '500+', label: 'Hospitals', icon: <Building2 size={18} /> },
  { value: '2000+', label: 'Doctors', icon: <Shield size={18} /> },
  { value: '10L+', label: 'Patients', icon: <Star size={18} /> },
  { value: '24/7', label: 'Support', icon: <Clock size={18} /> },
];

const testimonials = [
  { name: 'Priya Sharma', text: 'TeleCura made booking specialist appointments so easy. No more long waits!', location: 'Mumbai' },
  { name: 'Rajesh Kumar', text: "The medicine delivery is amazing. I get my father's medicines on time every month.", location: 'Delhi' },
  { name: 'Meena Iyer', text: "The video consultation feature saved us a trip to the hospital. Wonderful service!", location: 'Bangalore' },
];

export default function Landing() {
  const { t } = useLanguage();
  const [heroVis, setHeroVis] = useState(false);
  useEffect(() => { setTimeout(() => setHeroVis(true), 80); }, []);

  const features = [
    { icon: <Calendar size={24} />, title: t('landing.feat1'), desc: 'Schedule with top doctors, hospitals & specialist clinics in seconds.', color: '#2563eb', bg: '#eff6ff' },
    { icon: <FlaskConical size={24} />, title: 'Lab Diagnostics', desc: 'Book tests at Bonzer Labs & partner centers. Home collection available.', color: '#7c3aed', bg: '#ede9fe' },
    { icon: <ShoppingBag size={24} />, title: t('landing.feat2'), desc: 'Order prescriptions and OTC medicines delivered at your doorstep.', color: '#16a34a', bg: '#dcfce7' },
    { icon: <Video size={24} />, title: t('landing.feat3'), desc: 'Consult qualified doctors online from the comfort of your home.', color: '#c49a2a', bg: '#fef3c7' },
    { icon: <Syringe size={24} />, title: t('landing.feat4'), desc: "Track your child's immunization schedule and get timely reminders.", color: '#dc2626', bg: '#fee2e2' },
    { icon: <Building2 size={24} />, title: 'Hospital Network', desc: 'Find the best hospitals near you with real-time bed availability.', color: '#0891b2', bg: '#cffafe' },
  ];

  const stats = [
    { value: '500+', label: t('landing.statsHospitals'), icon: <Building2 size={18} /> },
    { value: '2000+', label: t('landing.statsDoctors'), icon: <Shield size={18} /> },
    { value: '10L+', label: t('landing.statsPatients'), icon: <Star size={18} /> },
    { value: '24/7', label: 'Support', icon: <Clock size={18} /> },
  ];

  return (
    <div style={{ background: 'white', overflowX: 'hidden' }}>

      {/* ── Hero Section ── */}
      <section style={{
        background: 'linear-gradient(135deg, #0d1f4e 0%, #1e3a8a 40%, #2563eb 75%, #0891b2 100%)',
        minHeight: '92vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden'
      }}>
        {/* Animated floating orbs */}
        <div style={{ position:'absolute', top:'10%', left:'5%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(196,154,42,0.15) 0%, transparent 70%)', animation:'floatOrb 8s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:'15%', right:'10%', width:250, height:250, borderRadius:'50%', background:'radial-gradient(circle, rgba(8,145,178,0.18) 0%, transparent 70%)', animation:'floatOrb 6s ease-in-out infinite reverse' }} />
        <div style={{ position:'absolute', top:'50%', right:'25%', width:180, height:180, borderRadius:'50%', background:'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)', animation:'floatOrb 10s ease-in-out infinite 2s' }} />

        {/* Floating medical icons */}
        {[
          { emoji:'🏥', top:'12%', left:'18%', delay:'0s', size:'1.6rem' },
          { emoji:'💊', top:'70%', left:'8%', delay:'1.5s', size:'1.4rem' },
          { emoji:'🩺', top:'25%', right:'15%', delay:'0.8s', size:'1.5rem' },
          { emoji:'🧬', bottom:'20%', left:'30%', delay:'2s', size:'1.3rem' },
          { emoji:'❤️', top:'55%', right:'8%', delay:'3s', size:'1.2rem' },
        ].map((p, i) => (
          <div key={i} style={{
            position:'absolute', top:p.top, bottom:p.bottom, left:p.left, right:p.right,
            fontSize:p.size, opacity:0.35,
            animation:`floatOrb 7s ease-in-out infinite ${p.delay}`,
            pointerEvents:'none', userSelect:'none'
          }}>{p.emoji}</div>
        ))}

        <div style={{
          maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center',
          opacity: heroVis ? 1 : 0, transform: heroVis ? 'none' : 'translateY(30px)',
          transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          {/* Left Text */}
          <div>
            {/* Gold pill badge */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(196,154,42,0.15)', border: '1px solid rgba(196,154,42,0.35)', borderRadius: '100px', padding: '0.35rem 1rem', marginBottom: '1.5rem', backdropFilter:'blur(8px)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f0c040', boxShadow:'0 0 8px rgba(240,192,64,0.8)', animation:'pulse 2s ease-in-out infinite' }} />
              <span style={{ color: '#f0c040', fontSize: '0.82rem', fontWeight: 600 }}>India's Integrated Healthcare Platform</span>
            </div>

            <h1 style={{ fontSize: 'clamp(2rem,4vw,3.25rem)', fontWeight: 900, color: 'white', lineHeight: 1.15, marginBottom: '1.25rem', letterSpacing: '-0.03em' }}>
              {t('landing.hero')}<br />
            </h1>

            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: 480 }}>
              {t('landing.heroSub')}
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" style={{
                padding: '0.95rem 2.25rem', borderRadius: '12px', fontWeight: 800, fontSize: '1rem',
                background: 'linear-gradient(135deg, #f0c040, #c49a2a)', color: '#0d1b3e',
                textDecoration: 'none', boxShadow: '0 8px 28px rgba(240,192,64,0.45)',
                display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.25s',
                letterSpacing: '-0.01em'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 14px 36px rgba(240,192,64,0.55)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 28px rgba(240,192,64,0.45)'; }}>
                {t('landing.getStarted')} <ArrowRight size={18} />
              </Link>
              <Link to="/login" style={{
                padding: '0.95rem 2.25rem', borderRadius: '12px', fontWeight: 700, fontSize: '1rem',
                background: 'rgba(255,255,255,0.1)', color: 'white',
                textDecoration: 'none', border: '1.5px solid rgba(255,255,255,0.25)',
                transition: 'all 0.25s', backdropFilter:'blur(8px)'
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = ''; }}>
                {t('common.back') === 'Back' ? 'Sign In' : t('auth.signInLink')}
              </Link>
            </div>

            {/* Trust indicators */}
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
              {['NABH Accredited', 'ISO 27001 Secure', '24/7 Support'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'rgba(255,255,255,0.65)', fontSize: '0.82rem' }}>
                  <Shield size={13} color="#f0c040" /> {item}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Quick Action Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            {[
              { icon: <Calendar size={22} />, label: 'Book Appointment', to: '/register', color: '#f0c040', bg: 'rgba(240,192,64,0.12)', border: 'rgba(240,192,64,0.25)' },
              { icon: <Video size={22} />, label: 'Video Consult', to: '/register', color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.2)' },
              { icon: <FlaskConical size={22} />, label: 'Lab Tests', to: '/register', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
              { icon: <ShoppingBag size={22} />, label: 'Order Medicine', to: '/register', color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.2)' },
              { icon: <Syringe size={22} />, label: 'Vaccinations', to: '/register', color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
              { icon: <Building2 size={22} />, label: 'Find Hospitals', to: '/register', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.2)' },
            ].map((item, i) => (
              <Link key={i} to={item.to} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: '0.65rem', padding: '1.5rem 0.75rem', borderRadius: '16px', textDecoration: 'none',
                background: item.bg, border: `1.5px solid ${item.border}`,
                transition: 'all 0.25s', textAlign: 'center', backdropFilter: 'blur(10px)'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.03)'; e.currentTarget.style.boxShadow = `0 12px 32px ${item.border}`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ color: item.color, filter: `drop-shadow(0 0 6px ${item.color}88)` }}>{item.icon}</div>
                <span style={{ color: 'white', fontSize: '0.82rem', fontWeight: 600 }}>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Wave divider */}
        <svg style={{ position: 'absolute', bottom: 0, left: 0, right: 0, width: '100%' }} viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="white" />
        </svg>
      </section>

      {/* ── Stats Bar ── */}
      <section style={{ background: 'white', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem' }}>
            {stats.map((s, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '1.75rem 1rem', border: '1px solid #e2e8f0', borderRadius: '16px', background: i % 2 === 0 ? '#f8fafc' : 'white', boxShadow: '0 2px 8px rgba(30,58,138,0.05)' }}>
                <div style={{ width: 48, height: 48, borderRadius: '12px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#2563eb' }}>{s.icon}</div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#1e3a8a', lineHeight: 1 }}>{s.value}</div>
                <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.35rem', fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ background: '#f8fafc', padding: '5rem 2rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ display: 'inline-block', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '100px', padding: '0.3rem 1rem', marginBottom: '1rem' }}>
              <span style={{ color: '#1e3a8a', fontSize: '0.82rem', fontWeight: 700 }}>EVERYTHING YOU NEED</span>
            </div>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#1e3a8a', marginBottom: '0.75rem' }}>Comprehensive Healthcare,<br />All in One Place</h2>
            <p style={{ color: '#64748b', maxWidth: 500, margin: '0 auto', lineHeight: 1.7 }}>TeleCura integrates all aspects of healthcare delivery into a single, seamless platform.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem' }}>
            {features.map((f, i) => (
              <div key={i} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '2rem 1.5rem', boxShadow: '0 2px 8px rgba(30,58,138,0.04)', transition: 'all 0.25s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(30,58,138,0.1)'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(30,58,138,0.04)'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: '14px', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: f.color }}>{f.icon}</div>
                <h4 style={{ color: '#1e3a8a', marginBottom: '0.6rem', fontSize: '1.05rem' }}>{f.title}</h4>
                <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Divider with gold accent ── */}
      <div style={{ height: 6, background: 'linear-gradient(90deg, #1e3a8a, #2563eb 40%, #c49a2a 70%, #e8b730)' }} />

      {/* ── Testimonials ── */}
      <section style={{ background: 'white', padding: '5rem 2rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 900, color: '#1e3a8a', marginBottom: '2.5rem' }}>Trusted by Millions of Patients</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem' }}>
            {testimonials.map((t, i) => (
              <div key={i} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '1.75rem' }}>
                <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '1rem' }}>
                  {[...Array(5)].map((_, j) => <Star key={j} size={14} fill="#c49a2a" color="#c49a2a" />)}
                </div>
                <p style={{ color: '#475569', lineHeight: 1.7, fontSize: '0.9rem', marginBottom: '1.25rem' }}>"{t.text}"</p>
                <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '0.9rem' }}>{t.name}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{t.location}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', padding: '5rem 2rem', textAlign: 'center' }}>
        <h2 style={{ color: 'white', fontSize: '2.2rem', fontWeight: 900, marginBottom: '1rem' }}>Start Your Health Journey Today</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '2rem', fontSize: '1rem' }}>Join over 10 lakh families who trust TeleCura for their healthcare needs.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={{
            padding: '0.875rem 2.25rem', borderRadius: '10px', fontWeight: 700, fontSize: '1rem',
            background: 'linear-gradient(135deg, #c49a2a, #e8b730)', color: 'white',
            textDecoration: 'none', boxShadow: '0 6px 20px rgba(196,154,42,0.4)',
            display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            {t('nav.register')} <ArrowRight size={18} />
          </Link>
          <Link to="/login" style={{
            padding: '0.875rem 2.25rem', borderRadius: '10px', fontWeight: 700, fontSize: '1rem',
            background: 'rgba(255,255,255,0.12)', color: 'white',
            textDecoration: 'none', border: '1.5px solid rgba(255,255,255,0.3)'
          }}>
            {t('nav.login')}
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: '#0f172a', padding: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <img src="/logo.png" alt="TeleCura" style={{ height: 32 }} onError={e => e.target.style.display = 'none'} />
          <span style={{ color: 'white', fontWeight: 800, fontSize: '1rem' }}>TeleCura</span>
        </div>
        <p style={{ color: '#475569', fontSize: '0.82rem' }}>© 2025 TeleCura. Bridging the Rural Healthcare Gap for India's Elderly.</p>
        <Link to="/portal" style={{ color: '#a78bfa', fontSize: '0.8rem', textDecoration: 'none', marginTop: '0.5rem', display: 'inline-block' }}>
          🏥 Hospital / Pharmacy / Lab Admin Portal →
        </Link>
      </footer>
    </div>
  );
}
