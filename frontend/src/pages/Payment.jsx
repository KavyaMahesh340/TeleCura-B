import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { QrCode, Copy, CheckCircle, Upload, ArrowLeft, Shield, Smartphone, ExternalLink, Loader } from 'lucide-react';

const API = 'http://localhost:5000/api';

const TYPE_LABEL = { APPOINTMENT: 'Appointment', ORDER: 'Medicine Order', LAB_BOOKING: 'Lab Test' };

export default function Payment() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const paymentType = params.get('type') || 'APPOINTMENT';
  const referenceId  = params.get('ref')    || '';
  const amount       = params.get('amount') || '0';

  const [qrConfig, setQrConfig]     = useState(null);
  const [paymentId, setPaymentId]   = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null); // PENDING | SUBMITTED | VERIFIED
  const [initiating, setInitiating] = useState(true);
  const [initError, setInitError]   = useState('');

  const [upiTxnId, setUpiTxnId]     = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]       = useState(false);
  const [copied, setCopied]         = useState(false);
  const [error, setError]           = useState('');
  const [gpayHint, setGpayHint]     = useState(false);
  const [upiCopied, setUpiCopied]   = useState(false);

  const token = localStorage.getItem('token');

  // On mount: load QR config + initiate payment record
  useEffect(() => {
    const init = async () => {
      try {
        // Load QR config (public endpoint)
        const qrRes = await fetch(`${API}/payments/qr/${paymentType}`);
        const qrData = await qrRes.json();
        if (qrData.success) setQrConfig(qrData.config);

        // Initiate / fetch existing payment record
        if (token && referenceId) {
          const payRes = await fetch(`${API}/payments/initiate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ referenceType: paymentType, referenceId, amount: parseFloat(amount) })
          });
          const payData = await payRes.json();
          if (payData.success) {
            setPaymentId(payData.payment.id);
            setPaymentStatus(payData.payment.status);
            if (payData.payment.status === 'SUBMITTED' || payData.payment.status === 'VERIFIED') {
              setSuccess(true);
            }
          } else {
            setInitError(payData.message || 'Could not initialise payment');
          }
        }
      } catch (e) {
        setInitError('Could not connect to server. Please try again.');
      } finally {
        setInitiating(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyUpiId = () => {
    navigator.clipboard.writeText(qrConfig?.upiId || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Open GPay / UPI deep-link
  const openGPay = () => {
    const upiId = qrConfig?.upiId || 'telecura@upi';
    const name  = encodeURIComponent(qrConfig?.accountName || 'TeleCura');
    const note  = encodeURIComponent(`${TYPE_LABEL[paymentType] || paymentType} Payment`);
    const upiUrl = `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`;
    const a = document.createElement('a');
    a.href = upiUrl;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => setGpayHint(true), 800);
  };

  const copyUpiIdDirect = () => {
    const upiId = qrConfig?.upiId || 'telecura@upi';
    navigator.clipboard.writeText(upiId).catch(() => {});
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!paymentId) {
      setError('Payment record not initialised. Please refresh and try again.');
      return;
    }
    setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      fd.append('paymentId', paymentId);
      fd.append('upiTxnId', upiTxnId);
      if (screenshot) fd.append('screenshot', screenshot);

      const res  = await fetch(`${API}/payments/confirm`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setSuccess(true);
      setTimeout(() => {
        if (paymentType === 'ORDER') navigate('/pharmacy/orders');
        else if (paymentType === 'LAB_BOOKING') navigate('/diagnostics');
        else navigate('/appointments');
      }, 3000);
    } catch (err) { setError(err.message || 'Failed to submit payment'); }
    finally { setSubmitting(false); }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0A1628 0%, #0d1f3c 50%, #0A1628 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem'
    }}>
      <div style={{ width: '100%', maxWidth: 500 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #1a73e8, #34a853)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 8px 30px rgba(26,115,232,0.35)' }}>
            <span style={{ fontSize: '2rem' }}>💳</span>
          </div>
          <h1 style={{ color: 'white', fontSize: '1.6rem', fontWeight: 900, margin: 0 }}>{t('pay.title')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', margin: '0.4rem 0 0 0', fontSize: '0.9rem' }}>
            {TYPE_LABEL[paymentType] || paymentType} · UPI / GPay
          </p>
        </div>

        {/* Initiating spinner */}
        {initiating && (
          <div style={{ background: 'rgba(27,46,75,0.75)', backdropFilter: 'blur(20px)', borderRadius: 24, padding: '3rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Loader size={36} color="#1a73e8" style={{ margin: '0 auto', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '1rem' }}>Setting up your payment…</p>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* Init error */}
        {!initiating && initError && (
          <div style={{ background: 'rgba(27,46,75,0.75)', backdropFilter: 'blur(20px)', borderRadius: 24, padding: '2rem', textAlign: 'center', border: '1px solid rgba(239,68,68,0.2)' }}>
            <div style={{ color: '#ef4444', fontWeight: 700, marginBottom: '1rem' }}>⚠️ {initError}</div>
            <button onClick={() => window.location.reload()} style={{ padding: '0.6rem 1.5rem', background: 'rgba(26,115,232,0.2)', border: '1px solid rgba(26,115,232,0.4)', color: '#60a5fa', borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>
              Retry
            </button>
          </div>
        )}

        {/* Main content */}
        {!initiating && !initError && (
          success ? (
            /* Success State */
            <div style={{ background: 'rgba(27,46,75,0.8)', backdropFilter: 'blur(20px)', borderRadius: 24, padding: '2.5rem', textAlign: 'center', border: '1px solid rgba(16,185,129,0.2)' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', border: '2px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <CheckCircle size={40} color="#10b981" />
              </div>
              <h2 style={{ color: 'white', margin: '0 0 0.75rem 0', fontWeight: 800 }}>
                {paymentStatus === 'VERIFIED' ? t('pay.verified') : t('pay.submitted')}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.55)', margin: '0 0 1rem 0' }}>
                {paymentStatus === 'VERIFIED'
                  ? 'Your payment has been verified successfully.'
                  : 'Your payment is pending verification. You\'ll be notified once confirmed.'}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem', margin: 0 }}>Redirecting…</p>
            </div>
          ) : (
            <div style={{ background: 'rgba(27,46,75,0.75)', backdropFilter: 'blur(20px)', borderRadius: 24, padding: '1.75rem', border: '1px solid rgba(255,255,255,0.08)' }}>

              {/* Amount Banner */}
              <div style={{ background: 'linear-gradient(135deg, #1a73e8, #0d47a1)', borderRadius: 16, padding: '1.25rem', textAlign: 'center', marginBottom: '1.5rem', boxShadow: '0 8px 24px rgba(26,115,232,0.3)' }}>
                <p style={{ color: 'rgba(255,255,255,0.75)', margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Total Amount</p>
                <h2 style={{ color: 'white', margin: 0, fontSize: '2.8rem', fontWeight: 900 }}>₹{amount}</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', margin: '0.25rem 0 0 0', fontSize: '0.8rem' }}>Secure UPI Payment</p>
              </div>

              {/* GPay Direct Button */}
              <button onClick={openGPay} style={{ width: '100%', padding: '1rem', borderRadius: 14, background: 'linear-gradient(135deg, #1a73e8, #34a853)', border: 'none', color: 'white', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', boxShadow: '0 6px 20px rgba(26,115,232,0.4)', marginBottom: '0.75rem', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(26,115,232,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 20px rgba(26,115,232,0.4)'; }}>
                <Smartphone size={20} />
                Open in GPay / UPI App
                <ExternalLink size={16} />
              </button>

              {/* Desktop hint */}
              {gpayHint && (
                <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(26,115,232,0.1)', border: '1px solid rgba(26,115,232,0.3)', borderRadius: 12 }}>
                  <div style={{ color: '#60a5fa', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Smartphone size={14} /> On mobile? Open this page on your phone to pay via GPay
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', marginBottom: '0.6rem' }}>Or pay manually using UPI ID below:</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: '0.5rem 0.75rem' }}>
                    <span style={{ color: 'white', fontWeight: 700, flex: 1, fontSize: '0.9rem' }}>{qrConfig?.upiId || 'telecura@upi'}</span>
                    <button onClick={copyUpiIdDirect} style={{ background: upiCopied ? 'rgba(16,185,129,0.2)' : 'rgba(26,115,232,0.25)', border: 'none', color: upiCopied ? '#10b981' : '#60a5fa', borderRadius: 6, padding: '0.3rem 0.6rem', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700 }}>
                      {upiCopied ? '✓ Copied!' : 'Copy'}
                    </button>
                  </div>
                  <button onClick={() => setGpayHint(false)} style={{ marginTop: '0.5rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '0.75rem' }}>Dismiss</button>
                </div>
              )}

              {/* Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem' }}>or scan QR code</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
              </div>

              {/* QR Code */}
              {qrConfig ? (
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'inline-block', padding: '0.875rem', border: '2px solid rgba(255,255,255,0.12)', borderRadius: 18, background: 'white' }}>
                    {qrConfig.qrImageUrl && qrConfig.qrImageUrl !== '/uploads/qr/default_qr.png' ? (
                      <img src={`http://localhost:5000${qrConfig.qrImageUrl}`} alt="UPI QR" style={{ width: 190, height: 190, objectFit: 'contain', display: 'block', borderRadius: 8 }} />
                    ) : (
                      <div style={{ width: 190, height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 10 }}>
                        <QrCode size={64} color="#94a3b8" />
                        <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.5rem', textAlign: 'center', padding: '0 0.5rem' }}>QR code will appear once admin uploads it</p>
                      </div>
                    )}
                  </div>

                  {/* UPI ID row */}
                  <div style={{ marginTop: '0.875rem', padding: '0.75rem 1rem', background: 'rgba(10,22,40,0.5)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', margin: 0 }}>UPI ID</p>
                      <p style={{ color: 'white', fontWeight: 700, margin: '0.15rem 0 0 0', fontSize: '0.9rem' }}>{qrConfig.upiId}</p>
                    </div>
                    <button onClick={copyUpiId} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.875rem', background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(26,115,232,0.15)', color: copied ? '#10b981' : '#60a5fa', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                      {copied ? <CheckCircle size={14} /> : <Copy size={14} />} {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.35)' }}>Loading payment details…</div>
              )}

              {/* Steps */}
              <div style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.15)', borderRadius: 12, padding: '1rem', marginBottom: '1.25rem' }}>
                <p style={{ color: '#D4AF37', fontWeight: 700, fontSize: '0.85rem', margin: '0 0 0.5rem 0' }}>📋 How to pay:</p>
                <ol style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', margin: 0, paddingLeft: '1.25rem', lineHeight: 2.1 }}>
                  <li>Tap <strong style={{ color: '#60a5fa' }}>Open in GPay</strong> above, OR open any UPI app</li>
                  <li>Scan the QR code and pay <strong style={{ color: 'white' }}>₹{amount}</strong></li>
                  <li>Copy the <strong style={{ color: 'white' }}>UPI Transaction ID</strong> shown in the app</li>
                  <li>Paste it below and click Submit</li>
                </ol>
              </div>

              {/* Form */}
              {error && <div style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', padding: '0.75rem', borderRadius: 10, marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid rgba(239,68,68,0.2)' }}>{error}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem' }}>UPI Transaction ID *</label>
                  <input required value={upiTxnId} onChange={e => setUpiTxnId(e.target.value)} placeholder="e.g., 423789654321"
                    style={{ width: '100%', padding: '0.75rem', background: 'rgba(10,22,40,0.7)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: '0.9rem', boxSizing: 'border-box', color: 'white', outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(26,115,232,0.6)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                </div>

                <div>
                  <label style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem' }}>Payment Screenshot (optional)</label>
                  <div style={{ border: `2px dashed ${screenshot ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 12, padding: '1.25rem', textAlign: 'center', cursor: 'pointer', background: screenshot ? 'rgba(16,185,129,0.06)' : 'rgba(10,22,40,0.3)', transition: 'all 0.2s' }}
                    onClick={() => document.getElementById('ssInput').click()}
                    onMouseEnter={e => e.currentTarget.style.borderColor = screenshot ? 'rgba(16,185,129,0.7)' : 'rgba(26,115,232,0.4)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = screenshot ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.1)'}>
                    {screenshot ? (
                      <div style={{ color: '#10b981' }}><CheckCircle size={24} style={{ margin: '0 auto 0.25rem' }} /><div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{screenshot.name}</div></div>
                    ) : (
                      <div style={{ color: 'rgba(255,255,255,0.35)' }}><Upload size={24} style={{ margin: '0 auto 0.25rem' }} /><div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Upload screenshot</div></div>
                    )}
                    <input id="ssInput" type="file" accept="image/*" onChange={e => setScreenshot(e.target.files[0])} style={{ display: 'none' }} />
                  </div>
                </div>

                <button type="submit" disabled={submitting || !upiTxnId} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  padding: '0.95rem', background: (!upiTxnId || submitting) ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg, #1a73e8, #0d47a1)',
                  color: (!upiTxnId || submitting) ? 'rgba(255,255,255,0.3)' : 'white',
                  border: 'none', borderRadius: 12, cursor: (!upiTxnId || submitting) ? 'not-allowed' : 'pointer',
                  fontWeight: 700, fontSize: '0.95rem', boxShadow: (!upiTxnId || submitting) ? 'none' : '0 6px 20px rgba(26,115,232,0.35)',
                  transition: 'all 0.2s'
                }}>
                  <Shield size={16} /> {submitting ? t('common.loading') : t('pay.submit')}
                </button>
              </form>

              <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', margin: '1rem auto 0', fontSize: '0.85rem' }}>
                <ArrowLeft size={14} /> {t('auth.backToLogin')}
              </button>
            </div>
          )
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        div[style*="maxWidth: 500"] > div { animation: fadeIn 0.4s ease; }
      `}</style>
    </div>
  );
}
