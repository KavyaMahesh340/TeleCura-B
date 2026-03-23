import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle, Heart } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d1f4e 0%, #1e3a8a 45%, #2563eb 80%, #0891b2 100%)',
      padding: '2rem', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: '-100px', right: '-80px', width: 350, height: 350, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', left: '-60px', width: 280, height: 280, borderRadius: '50%', background: 'rgba(240,192,64,0.06)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#D4AF37,#F0C040)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(212,175,55,0.4)' }}>
              <Heart size={22} fill="white" color="white" />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>Tele<span style={{ color: '#D4AF37' }}>Cura</span></span>
          </Link>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.97)', borderRadius: 20, padding: '2.5rem', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
          {!sent ? (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ color: '#1e3a8a', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                  {t('auth.forgotTitle')}
                </h2>
                <p style={{ color: '#64748b', lineHeight: 1.6 }}>
                  {t('auth.forgotDesc')}
                </p>
              </div>

              {error && (
                <div style={{ padding: '0.875rem 1rem', background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '10px', marginBottom: '1.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">{t('auth.email')}</label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                      <Mail size={16} />
                    </div>
                    <input
                      type="email" required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="form-input"
                      style={{ paddingLeft: '2.6rem' }}
                    />
                  </div>
                </div>

                <button
                  type="submit" disabled={loading}
                  className="btn btn-primary btn-full btn-lg"
                  style={{ marginTop: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  {loading ? (
                    <>
                      <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      {t('auth.sending')}
                    </>
                  ) : (
                    <><Send size={16} /> {t('auth.sendLink')}</>
                  )}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem' }}>
                  <ArrowLeft size={15} /> {t('auth.backToLogin')}
                </Link>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', border: '3px solid #34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <CheckCircle size={36} color="#10b981" />
              </div>
              <h2 style={{ color: '#1e3a8a', fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                {t('auth.checkInbox')}
              </h2>
              <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '0.5rem' }}>
                {t('auth.checkDesc')} <strong>{email}</strong>.
              </p>
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                The link expires in <strong>1 hour</strong>. Check your spam folder if you don't see it.
              </p>
              <Link to="/login" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={16} /> {t('auth.backToLogin')}
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
