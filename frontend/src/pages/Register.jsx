import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { GoogleLogin } from '@react-oauth/google';
import { Heart, User, Mail, Lock, Phone, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export default function Register() {
  const { register, googleAuth } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', gender: '', dob: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const onGoogleSuccess = async (credentialResponse) => {
    setGoogleLoading(true); setError('');
    try {
      await googleAuth(credentialResponse.credential);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Google sign-up failed. Please try again.');
    } finally { setGoogleLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, gender: form.gender, dob: form.dob });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const f = (field, val) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--navy-900)', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-100px', right: '-80px', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,175,55,0.07), transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#D4AF37,#F0C040)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(212,175,55,0.4)' }}>
              <Heart size={22} fill="white" color="white" />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Tele<span style={{ color: '#D4AF37' }}>Cura</span></span>
          </Link>
        </div>

        <div style={{ background: 'rgba(27,46,75,0.6)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: 20, padding: '2.5rem', backdropFilter: 'blur(12px)' }}>
          <h2 style={{ color: 'white', marginBottom: '0.4rem', textAlign: 'center' }}>{t('auth.createAccount')}</h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{t('auth.joinUs')}</p>

          {/* Google Sign-Up */}
          <div style={{ marginBottom: '1.25rem' }}>
            {googleLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', background: 'rgba(255,255,255,0.06)' }}>
                <div style={{ width: 16, height: 16, border: '2px solid #60a5fa', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.87rem' }}>Creating account with Google…</span>
              </div>
            ) : (
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => setError('Google sign-up failed. Please try again.')}
                theme="filled_blue"
                size="large"
                width="440"
                text="signup_with"
                shape="rectangular"
                logo_alignment="left"
              />
            )}
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 600 }}>{t('auth.orCreate')}</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, marginBottom: '1.25rem' }}>
              <AlertCircle size={16} color="#ef4444" />
              <span style={{ color: '#ef4444', fontSize: '0.87rem' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">{t('auth.fullName')} *</label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input required placeholder={t('auth.fullName')} value={form.name} onChange={e => f('name', e.target.value)} className="form-input" style={{ paddingLeft: '2.35rem' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('auth.email')} *</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input type="email" required placeholder="you@example.com" value={form.email} onChange={e => f('email', e.target.value)} className="form-input" style={{ paddingLeft: '2.35rem' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{t('auth.phone')}</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                  <input placeholder="Mobile number" value={form.phone} onChange={e => f('phone', e.target.value)} className="form-input" style={{ paddingLeft: '2.35rem' }} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth.gender')}</label>
                <select value={form.gender} onChange={e => f('gender', e.target.value)} className="form-select">
                  <option value="">{t('auth.select')}</option>
                  <option value="Male">{t('auth.male')}</option>
                  <option value="Female">{t('auth.female')}</option>
                  <option value="Other">{t('auth.other')}</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('auth.dob')}</label>
              <input type="date" value={form.dob} onChange={e => f('dob', e.target.value)} className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">{t('auth.password')} *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input type={showPwd ? 'text' : 'password'} required placeholder="Min. 6 characters" value={form.password} onChange={e => f('password', e.target.value)} className="form-input" style={{ paddingLeft: '2.35rem', paddingRight: '2.5rem' }} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer', padding: 0 }}>
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('auth.confirmPwd')} *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input type="password" required placeholder="Repeat password" value={form.confirmPassword} onChange={e => f('confirmPassword', e.target.value)} className="form-input" style={{ paddingLeft: '2.35rem' }} />
                {form.confirmPassword && form.password === form.confirmPassword && (
                  <CheckCircle size={15} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg" style={{ marginTop: '0.5rem' }}>
              {loading ? <><span style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(10,22,40,0.3)', borderTopColor: '#0A1628', animation: 'spin 0.7s linear infinite' }} /> {t('auth.creating')}</> : t('auth.createAccount')}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem' }}>
              {t('auth.alreadyHave')}{' '}
              <Link to="/login" style={{ color: '#D4AF37', fontWeight: 600 }}>{t('auth.signInLink')}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
