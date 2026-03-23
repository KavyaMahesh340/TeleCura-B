import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { GoogleLogin } from '@react-oauth/google';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Shield } from 'lucide-react';

export default function Login() {
  const { t } = useLanguage();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { login, googleAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally { setLoading(false); }
  };

  const onGoogleSuccess = async (credentialResponse) => {
    setGoogleLoading(true); setError('');
    try {
      await googleAuth(credentialResponse.credential);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Google sign-in failed. Please try again.');
    } finally { setGoogleLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>

      {/* Left — Branding Panel */}
      <div style={{
        background: 'linear-gradient(135deg, #0d1f4e 0%, #1e3a8a 45%, #2563eb 80%, #0891b2 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '3rem', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', animation: 'floatOrb 10s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 240, height: 240, borderRadius: '50%', background: 'rgba(240,192,64,0.08)', animation: 'floatOrb 8s ease-in-out infinite reverse' }} />

        <div style={{ position: 'relative', textAlign: 'center', maxWidth: 360 }}>
          <img src="/logo.png" alt="TeleCura" style={{ height: 100, marginBottom: '2rem' }}
            onError={e => { e.target.style.display='none'; }} />
          <h1 style={{ color: 'white', fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
            Tele<span style={{ color: '#f0c040', textShadow: '0 0 24px rgba(240,192,64,0.5)' }}>Cura</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, fontSize: '1rem', marginBottom: '2.5rem' }}>
            Bridging the Healthcare Gap for India's Elderly — end-to-end digital healthcare for every family.
          </p>
          {['Book specialist appointments', 'Order medicines at home', 'Video consultations 24/7', 'Track vaccinations'].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', textAlign: 'left' }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(240,192,64,0.15)', border: '1.5px solid rgba(240,192,64,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f0c040' }} />
              </div>
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Login Form */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ color: '#1e3a8a', fontSize: '1.9rem', fontWeight: 800, marginBottom: '0.4rem' }}>Welcome Back</h2>
            <p style={{ color: '#64748b' }}>Sign in to your TeleCura account</p>
          </div>

          {error && (
            <div style={{ padding: '0.875rem 1rem', background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '10px', marginBottom: '1.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          {/* Google Sign-In */}
          <div style={{ marginBottom: '1.5rem' }}>
            {googleLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white' }}>
                <div style={{ width: 18, height: 18, border: '2px solid #2563eb', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Signing in with Google…</span>
              </div>
            ) : (
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => setError('Google sign-in failed. Please try again.')}
                theme="outline"
                size="large"
                width="420"
                text="signin_with"
                shape="rectangular"
                logo_alignment="left"
              />
            )}
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            <span style={{ color: '#94a3b8', fontSize: '0.78rem', fontWeight: 600 }}>{t('auth.orEmail')}</span>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div className="form-group">
              <label className="form-label">{t('auth.email')}</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <Mail size={16} />
                </div>
                <input
                  type="email" required
                  value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="form-input" style={{ paddingLeft: '2.6rem' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('auth.password')}</label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <Lock size={16} />
                </div>
                <input
                  type={showPwd ? 'text' : 'password'} required
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Your password"
                  className="form-input" style={{ paddingLeft: '2.6rem', paddingRight: '2.75rem' }}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{
                  position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex'
                }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/forgot-password" style={{ color: '#2563eb', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
                {t('auth.forgotPwd')}
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg" style={{ marginTop: '0.5rem' }}>
              {loading ? t('auth.signingIn') : <><span>{t('auth.signInBtn')}</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem', marginTop: '1.5rem' }}>
            {t('auth.noAccount')}{' '}
            <Link to="/register" style={{ color: '#2563eb', fontWeight: 700 }}>{t('auth.createOne')}</Link>
          </p>

          {/* Demo credentials */}
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Shield size={14} color="#2563eb" />
              <span style={{ color: '#1e3a8a', fontWeight: 700, fontSize: '0.82rem' }}>Demo Credentials</span>
            </div>
            <div style={{ color: '#475569', fontSize: '0.82rem', lineHeight: 1.7 }}>
              Email: <strong>rahul@telecura.com</strong><br />
              Password: <strong>password123</strong>
            </div>
          </div>
        </div>
      </div>

      <style>{`@media (max-width: 700px) { div[style*="gridTemplateColumns: '1fr 1fr'"] { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
