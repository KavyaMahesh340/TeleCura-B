import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage, LANGUAGES } from '../i18n/LanguageContext';
import {
  Bell, User, Menu, X, Calendar, Stethoscope,
  FlaskConical, ShoppingBag, Video, Syringe, LogOut,
  LayoutDashboard, Building2, ChevronDown, Sun, Moon, ShieldCheck, Shield, Globe
} from 'lucide-react';

import api from '../utils/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t, lang, switchLanguage, languages } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (langRef.current && !langRef.current.contains(e.target)) setLangMenuOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const el = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', el);
    return () => window.removeEventListener('scroll', el);
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(d => setUnread(d.unreadCount || 0)).catch(() => {});
    }
  }, [user, location.pathname]);

  const handleLogout = () => { logout(); navigate('/'); };

  const navLinks = [
    { to: '/dashboard',    icon: <LayoutDashboard size={15} />, label: t('nav.dashboard') },
    { to: '/appointments', icon: <Calendar size={15} />,        label: t('nav.appointments') },
    { to: '/doctors',      icon: <Stethoscope size={15} />,     label: t('nav.doctors') },
    { to: '/hospitals',    icon: <Building2 size={15} />,       label: t('nav.hospitals') },
    { to: '/diagnostics',  icon: <FlaskConical size={15} />,    label: t('nav.diagnostics') },
    { to: '/pharmacy',     icon: <ShoppingBag size={15} />,     label: t('nav.pharmacy') },
    { to: '/video-consult',icon: <Video size={15} />,           label: t('nav.video') },
    { to: '/vaccinations', icon: <Syringe size={15} />,         label: t('nav.vaccines') },
    { to: '/vault',        icon: <Shield size={15} />,          label: t('nav.vault') },
  ];

  const isActive = (to) => location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: 'var(--bg-card)',
      borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
      boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
      transition: 'all 0.25s'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '66px' }}>

          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', flexShrink: 0 }}>
            <img src="/logo.png" alt="TeleCura" style={{ height: '44px', width: 'auto' }}
              onError={e => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            {/* Fallback if logo.png not present */}
            <div style={{ display: 'none', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
                <span style={{ color: 'white', fontWeight: 800, fontSize: '1.05rem' }}>TC</span>
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e3a8a', letterSpacing: '-0.02em' }}>
                Tele<span style={{ color: '#c49a2a' }}>Cura</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', overflowX: 'auto' }} className="desktop-nav">
              {navLinks.slice(0, 7).map(link => {
                const active = isActive(link.to);
                return (
                  <Link key={link.to} to={link.to} style={{
                    display: 'flex', alignItems: 'center', gap: '0.35rem',
                    padding: '0.45rem 0.75rem', borderRadius: '8px',
                    fontSize: '0.82rem', fontWeight: 600,
                    color: active ? '#1e3a8a' : '#64748b',
                    background: active ? '#eff6ff' : 'transparent',
                    borderBottom: active ? '2px solid #2563eb' : '2px solid transparent',
                    transition: 'all 0.18s', whiteSpace: 'nowrap', textDecoration: 'none'
                  }}
                    onMouseEnter={e => { if (!active) { e.currentTarget.style.color = '#1e3a8a'; e.currentTarget.style.background = '#f8fafc'; } }}
                    onMouseLeave={e => { if (!active) { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'transparent'; } }}
                  >
                    <span style={{ color: active ? '#2563eb' : '#94a3b8' }}>{link.icon}</span>
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>

            {/* Language Switcher */}
            <div ref={langRef} style={{ position: 'relative' }}>
              <button onClick={() => setLangMenuOpen(!langMenuOpen)} style={{
                display: 'flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.35rem 0.65rem', background: 'var(--bg-hover)',
                border: '1px solid var(--border)', borderRadius: 8,
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700,
                color: 'var(--text-heading)', transition: 'all 0.18s'
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--blue-xlight)'}
                onMouseLeave={e => { if (!langMenuOpen) e.currentTarget.style.background = 'var(--bg-hover)'; }}
              >
                <Globe size={14} />
                {languages.find(l => l.code === lang)?.native || 'EN'}
                <ChevronDown size={11} style={{ transform: langMenuOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
              </button>
              {langMenuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 6px)',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 12, minWidth: 145, overflow: 'hidden',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 400,
                  animation: 'slideUp 0.15s ease'
                }}>
                  {languages.map(l => (
                    <button key={l.code} onClick={() => { switchLanguage(l.code); setLangMenuOpen(false); }}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.6rem',
                        padding: '0.6rem 1rem', background: l.code === lang ? 'var(--blue-xlight)' : 'transparent',
                        border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: l.code === lang ? 700 : 500,
                        color: l.code === lang ? 'var(--blue)' : 'var(--text-secondary)', textAlign: 'left',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { if (l.code !== lang) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={e => { if (l.code !== lang) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span>{l.flag}</span>
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{l.native}</div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{l.label}</div>
                      </div>
                      {l.code === lang && <span style={{ marginLeft: 'auto', color: 'var(--blue)', fontSize: '0.8rem' }}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button onClick={toggleTheme} className="theme-toggle" title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {theme === 'dark' ? <Sun size={17} color="#f0c040" /> : <Moon size={17} />}
            </button>

            {user ? (
              <>
                {/* Notification Bell */}
                <Link to="/notifications" style={{
                  position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 38, height: 38, borderRadius: '9px', color: 'var(--text-secondary)',
                  background: 'var(--bg-hover)', border: '1px solid var(--border)', transition: 'all 0.18s'
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue-xlight)'; e.currentTarget.style.color = 'var(--blue)'; e.currentTarget.style.borderColor = 'var(--border-blue)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <Bell size={17} />
                  {unread > 0 && (
                    <span style={{
                      position: 'absolute', top: 4, right: 4,
                      width: 8, height: 8, borderRadius: '50%',
                      background: '#c49a2a', border: '1.5px solid white'
                    }} />
                  )}
                </Link>

                {/* User Menu */}
                <div style={{ position: 'relative' }}>
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.35rem 0.75rem 0.35rem 0.35rem',
                    background: 'var(--bg-hover)', border: '1px solid var(--border)',
                    borderRadius: '24px', cursor: 'pointer', transition: 'all 0.18s'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue-xlight)'; e.currentTarget.style.borderColor = 'var(--border-blue)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem', fontWeight: 700, color: 'white'
                    }}>
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-heading)', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.name?.split(' ')[0]}
                    </span>
                    <ChevronDown size={13} color="var(--text-muted)" style={{ transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                  </button>

                  {userMenuOpen && (
                    <div style={{
                      position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                      background: 'var(--bg-card)', border: '1px solid var(--border)',

                      borderRadius: '14px', minWidth: '200px', overflow: 'hidden',
                      boxShadow: '0 12px 40px rgba(30,58,138,0.12)', zIndex: 300,
                      animation: 'slideUp 0.15s ease'
                    }}>
                      {/* User Info */}
                      <div style={{ padding: '1rem 1rem 0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '0.9rem' }}>{user.name}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.1rem' }}>{user.email}</div>
                      </div>

                      {[
                        { to: '/dashboard',    icon: <LayoutDashboard size={15} />, label: t('nav.dashboard') },
                        { to: '/profile',      icon: <User size={15} />,            label: t('nav.profile') },
                        { to: '/vault',        icon: <Shield size={15} />,          label: `${t('nav.vault')} 🔐` },
                        { to: '/vaccinations', icon: <Syringe size={15} />,         label: t('nav.vaccines') },
                        { to: '/video-consult',icon: <Video size={15} />,           label: t('nav.video') },
                      ].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setUserMenuOpen(false)} style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.65rem 1rem', fontSize: '0.85rem', fontWeight: 500,
                          color: 'var(--text-secondary)', transition: 'all 0.15s', textDecoration: 'none'
                        }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-heading)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
                        >
                          <span style={{ color: 'var(--blue)' }}>{item.icon}</span> {item.label}
                        </Link>
                      ))}

                      <div style={{ height: '1px', background: 'var(--border)', margin: '0.25rem 0' }} />
                      <button onClick={handleLogout} style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
                        padding: '0.65rem 1rem', fontSize: '0.85rem', fontWeight: 500,
                        color: '#dc2626', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left'
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  )}
                </div>

                {/* Mobile menu button */}
                <button onClick={() => setMenuOpen(!menuOpen)} style={{
                  display: 'none', width: 38, height: 38, alignItems: 'center', justifyContent: 'center',
                  background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '9px', cursor: 'pointer', color: '#475569'
                }} className="mobile-menu-btn">
                  {menuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <Link to="/portal" style={{
                  display: 'flex', alignItems: 'center', gap: '0.35rem',
                  padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600,
                  color: '#7c3aed', border: '1.5px solid #ede9fe', textDecoration: 'none', transition: 'all 0.18s',
                  background: 'transparent'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                ><ShieldCheck size={14} /> {t('nav.portal')}</Link>
                <Link to="/login" style={{
                  padding: '0.5rem 1.1rem', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600,
                  color: '#1e3a8a', border: '1.5px solid #bfdbfe', textDecoration: 'none', transition: 'all 0.18s',
                  background: 'transparent'
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >{t('nav.login')}</Link>
                <Link to="/register" className="btn btn-primary btn-sm">{t('nav.register')}</Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {menuOpen && user && (
          <div style={{ padding: '0.75rem 0 1rem', borderTop: '1px solid #f1f5f9' }}>
            {navLinks.map(link => {
              const active = isActive(link.to);
              return (
                <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.65rem 0.5rem', borderRadius: '8px',
                  fontSize: '0.9rem', fontWeight: 600,
                  color: active ? '#1e3a8a' : '#475569',
                  background: active ? '#eff6ff' : 'transparent',
                  textDecoration: 'none'
                }}>
                  <span style={{ color: active ? '#2563eb' : '#94a3b8' }}>{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @keyframes slideUp { from { transform: translateY(8px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </nav>
  );
}
