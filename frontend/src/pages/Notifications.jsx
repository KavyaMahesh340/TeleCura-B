import { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';
import { Bell, CheckCheck, Calendar, FlaskConical, ShoppingBag, Syringe, Info } from 'lucide-react';

const TYPE_ICON = {
  APPOINTMENT: <Calendar size={16} color="#D4AF37" />,
  LAB: <FlaskConical size={16} color="#3b82f6" />,
  ORDER: <ShoppingBag size={16} color="#10b981" />,
  VACCINATION: <Syringe size={16} color="#f59e0b" />,
  INFO: <Info size={16} color="#8b5cf6" />,
};

const TYPE_BG = {
  APPOINTMENT: 'rgba(212,175,55,0.08)',
  LAB: 'rgba(59,130,246,0.08)',
  ORDER: 'rgba(16,185,129,0.08)',
  VACCINATION: 'rgba(245,158,11,0.08)',
  INFO: 'rgba(139,92,246,0.08)',
};

export default function Notifications() {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  const load = () => {
    api.get('/notifications').then(d => {
      setNotifications(d.notifications || []);
      setUnread(d.unreadCount || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnread(u => Math.max(0, u - 1));
    } catch (e) {}
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnread(0);
    } catch (e) {}
  };

  if (loading) return <div className="page-content loading-container"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            Notifications
            {unread > 0 && <span style={{ padding: '0.15rem 0.65rem', background: '#D4AF37', color: '#0A1628', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 800 }}>{unread}</span>}
          </h1>
          <p>Stay informed about your healthcare activities</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCheck size={15} /> {t('notif.markAll')}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={56} />
          <p style={{ marginTop: '1rem', fontSize: '1rem' }}>{t('notif.noNotif')}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n, i) => (
            <div key={i} onClick={() => !n.read && markRead(n.id)} style={{
              display: 'flex', gap: '1rem', padding: '1.1rem 1.25rem',
              background: n.read ? 'rgba(27,46,75,0.35)' : 'rgba(27,46,75,0.6)',
              border: `1px solid ${n.read ? 'rgba(255,255,255,0.04)' : 'rgba(212,175,55,0.15)'}`,
              borderRadius: 14, cursor: n.read ? 'default' : 'pointer',
              transition: 'all 0.2s'
            }}
              onMouseEnter={e => { if (!n.read) e.currentTarget.style.borderColor = 'rgba(212,175,55,0.3)'; }}
              onMouseLeave={e => { if (!n.read) e.currentTarget.style.borderColor = 'rgba(212,175,55,0.15)'; }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 12, background: TYPE_BG[n.type] || 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {TYPE_ICON[n.type] || <Bell size={16} color="#D4AF37" />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                  <h5 style={{ color: 'white', flex: 1 }}>{n.title}</h5>
                  {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#D4AF37', flexShrink: 0 }} />}
                </div>
                <p style={{ color: 'var(--gray-400)', fontSize: '0.85rem', lineHeight: 1.55 }}>{n.message}</p>
                <p style={{ color: 'var(--gray-600)', fontSize: '0.75rem', marginTop: '0.4rem' }}>
                  {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
