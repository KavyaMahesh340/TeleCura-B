import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, Heart, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';

export default function ResetPassword() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) setError('Invalid reset link. Please request a new password reset.');
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password: form.password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3500);
    } catch (err) {
      setError(err.message || 'Failed to reset password. Please request a new link.');
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthColor = ['#e2e8f0', '#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#10b981'][strength];
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][strength];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d1f4e 0%, #1e3a8a 45%, #2563eb 80%, #0891b2 100%)',
      padding: '2rem', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: '-100px', right: '-80px', width: 350, height: 350, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', left: '-60px', width: 280, height: 280, borderRadius: '50%', background: 'rgba(240,192,64,0.06)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#D4AF37,#F0C040)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(212,175,55,0.4)' }}>
              <Heart size={22} fill="white" color="white" />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Tele<span style={{ color: '#D4AF37' }}>Cura</span></span>
          </Link>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.97)', borderRadius: 20, padding: '2.5rem', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
                border: '3px solid #34d399',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem'
              }}>
                <CheckCircle size={36} color="#10b981" />
              </div>
              <h2 style={{ color: '#1e3a8a', fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                {t('auth.pwdReset')}
              </h2>
              <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '0.5rem' }}>
                {t('auth.pwdSuccess')}
              </p>
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '2rem' }}>
                {t('auth.redirecting')}
              </p>
              <Link to="/login" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={16} /> Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ color: '#1e3a8a', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                  {t('auth.resetTitle')}
                </h2>
                <p style={{ color: '#64748b', lineHeight: 1.6 }}>
                  {t('auth.resetDesc')}
                </p>
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.875rem 1rem', background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '10px', marginBottom: '1.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">{t('auth.password')}</label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                      <Lock size={16} />
                    </div>
                    <input
                      type={showPwd ? 'text' : 'password'} required
                      value={form.password}
                      onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                      placeholder="Min. 6 characters"
                      className="form-input"
                      style={{ paddingLeft: '2.6rem', paddingRight: '2.75rem' }}
                    />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {form.password && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ height: 4, background: '#e2e8f0', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(strength / 5) * 100}%`, background: strengthColor, borderRadius: 2, transition: 'all 0.3s ease' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: strengthColor, fontWeight: 600 }}>{strengthLabel}</span>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">{t('auth.confirmPwd')}</label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                      <Lock size={16} />
                    </div>
                    <input
                      type="password" required
                      value={form.confirmPassword}
                      onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
                      placeholder="Repeat password"
                      className="form-input"
                      style={{ paddingLeft: '2.6rem', paddingRight: '2.75rem' }}
                    />
                    {form.confirmPassword && form.password === form.confirmPassword && (
                      <CheckCircle size={16} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#10b981' }} />
                    )}
                  </div>
                </div>

                <button
                  type="submit" disabled={loading || !token}
                  className="btn btn-primary btn-full btn-lg"
                  style={{ marginTop: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  {loading ? (
                    <>
                      <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      {t('auth.resetting')}
                    </>
                  ) : t('auth.resetBtn')}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <Link to="/forgot-password" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem' }}>
                  <ArrowLeft size={15} /> {t('auth.requestNew')}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
