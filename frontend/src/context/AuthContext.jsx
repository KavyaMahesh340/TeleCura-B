import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('telecura_token');
    const storedUser = localStorage.getItem('telecura_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      // Validate token
      api.get('/auth/me')
        .then(data => { setUser(data.user); localStorage.setItem('telecura_user', JSON.stringify(data.user)); })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    localStorage.setItem('telecura_token', data.token);
    localStorage.setItem('telecura_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (formData) => {
    const data = await api.post('/auth/register', formData);
    localStorage.setItem('telecura_token', data.token);
    localStorage.setItem('telecura_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('telecura_token');
    localStorage.removeItem('telecura_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('telecura_user', JSON.stringify(updatedUser));
  };

  const googleAuth = async (credential) => {
    const data = await api.post('/auth/google', { credential });
    localStorage.setItem('telecura_token', data.token);
    localStorage.setItem('telecura_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const forgotPassword = async (email) => {
    return await api.post('/auth/forgot-password', { email });
  };

  const resetPassword = async (token, password) => {
    return await api.post('/auth/reset-password', { token, password });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleAuth, logout, updateUser, forgotPassword, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
