import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { User, Mail, Phone, Calendar, MapPin, Lock, Save, CheckCircle } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: '', phone: '', gender: '', dob: '', address: '', avatar: '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', gender: user.gender || '', dob: user.dob || '', address: user.address || '', avatar: user.avatar || '' });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true); setSuccess(''); setError('');
    try {
      const data = await api.put('/users/profile', form);
      updateUser(data.user);
      setSuccess(t('profile.updateSuccess'));
    } catch (err) { setError(err.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handlePwdSave = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) return setError('Passwords do not match');
    setPwdSaving(true); setSuccess(''); setError('');
    try {
      await api.put('/users/password', { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
      setSuccess('Password changed successfully!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { setError(err.message || 'Password change failed'); }
    finally { setPwdSaving(false); }
  };

  const f = (field, val) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>{t('profile.title')}</h1>
        <p>Manage your personal information and account settings</p>
      </div>

      {/* Profile Header */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#D4AF37,#F0C040)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#0A1628', fontSize: '2rem', boxShadow: '0 6px 20px rgba(212,175,55,0.35)', flexShrink: 0 }}>
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h3 style={{ color: 'white' }}>{user?.name}</h3>
          <p style={{ color: '#D4AF37', fontSize: '0.88rem', fontWeight: 600 }}>{user?.role}</p>
          <p style={{ color: 'var(--gray-400)', fontSize: '0.85rem', marginTop: '0.2rem' }}>{user?.email}</p>
        </div>
      </div>

      <div className="tabs" style={{ maxWidth: 400 }}>
        <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>{t('profile.edit')}</button>
        <button className={`tab ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>Security</button>
      </div>

      {success && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, marginBottom: '1.25rem' }}>
          <CheckCircle size={16} color="#10b981" />
          <span style={{ color: '#10b981', fontSize: '0.88rem' }}>{success}</span>
        </div>
      )}
      {error && (
        <div style={{ padding: '0.875rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, marginBottom: '1.25rem' }}>
          <span style={{ color: '#ef4444', fontSize: '0.88rem' }}>{error}</span>
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSave} className="card">
          <h4 style={{ color: 'white', marginBottom: '1.5rem' }}>{t('profile.title')}</h4>
          <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label"><User size={13} style={{ display: 'inline' }} /> {t('profile.name')}</label>
              <input value={form.name} onChange={e => f('name', e.target.value)} className="form-input" placeholder="Your full name" />
            </div>
            <div className="form-group">
              <label className="form-label"><Phone size={13} style={{ display: 'inline' }} /> {t('profile.phone')}</label>
              <input value={form.phone} onChange={e => f('phone', e.target.value)} className="form-input" placeholder="Mobile number" />
            </div>
            <div className="form-group">
              <label className="form-label">{t('profile.gender')}</label>
              <select value={form.gender} onChange={e => f('gender', e.target.value)} className="form-select">
                <option value="">{t('auth.select')}</option>
                <option value="Male">{t('auth.male')}</option>
                <option value="Female">{t('auth.female')}</option>
                <option value="Other">{t('auth.other')}</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label"><Calendar size={13} style={{ display: 'inline' }} /> {t('profile.dob')}</label>
              <input type="date" value={form.dob} onChange={e => f('dob', e.target.value)} className="form-input" />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label"><MapPin size={13} style={{ display: 'inline' }} /> {t('profile.address')}</label>
            <textarea value={form.address} onChange={e => f('address', e.target.value)} className="form-textarea" placeholder="Your full address" style={{ minHeight: 80 }} />
          </div>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label"><Mail size={13} style={{ display: 'inline' }} /> {t('profile.email')}</label>
            <input value={user?.email || ''} disabled className="form-input" style={{ opacity: 0.6 }} />
          </div>
          <button type="submit" disabled={saving} className="btn btn-primary">
            <Save size={15} /> {saving ? t('common.loading') : t('profile.save')}
          </button>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={handlePwdSave} className="card">
          <h4 style={{ color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Lock size={16} color="#D4AF37" /> Change Password</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" required value={pwdForm.currentPassword} onChange={e => setPwdForm(p => ({ ...p, currentPassword: e.target.value }))} className="form-input" placeholder="Your current password" />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" required minLength={6} value={pwdForm.newPassword} onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))} className="form-input" placeholder="Min. 6 characters" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input type="password" required value={pwdForm.confirmPassword} onChange={e => setPwdForm(p => ({ ...p, confirmPassword: e.target.value }))} className="form-input" placeholder="Repeat new password" />
            </div>
          </div>
          <button type="submit" disabled={pwdSaving} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
            <Lock size={15} /> {pwdSaving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
}
