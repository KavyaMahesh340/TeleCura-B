import { createContext, useContext, useState, useCallback } from 'react';

const PortalAuthContext = createContext(null);

const API = 'http://localhost:5000/api';

export function PortalAuthProvider({ children }) {
  const [portalUser, setPortalUser] = useState(() => {
    try {
      const stored = localStorage.getItem('telecura_portal_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [portalToken, setPortalToken] = useState(() => localStorage.getItem('telecura_portal_token') || null);

  const portalLogin = useCallback(async (email, password, role) => {
    const res = await fetch(`${API}/portal/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Login failed');
    localStorage.setItem('telecura_portal_token', data.token);
    localStorage.setItem('telecura_portal_user', JSON.stringify(data.account));
    setPortalToken(data.token);
    setPortalUser(data.account);
    return data.account;
  }, []);

  const portalLogout = useCallback(() => {
    localStorage.removeItem('telecura_portal_token');
    localStorage.removeItem('telecura_portal_user');
    setPortalToken(null);
    setPortalUser(null);
  }, []);

  const portalFetch = useCallback(async (url, options = {}) => {
    const res = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${portalToken}`,
        ...(options.headers || {})
      }
    });
    return res.json();
  }, [portalToken]);

  return (
    <PortalAuthContext.Provider value={{ portalUser, portalToken, portalLogin, portalLogout, portalFetch }}>
      {children}
    </PortalAuthContext.Provider>
  );
}

export function usePortalAuth() {
  const ctx = useContext(PortalAuthContext);
  if (!ctx) throw new Error('usePortalAuth must be used within PortalAuthProvider');
  return ctx;
}
