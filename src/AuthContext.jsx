import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('bi_token')) return setLoading(false);
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('bi_token'))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, body) => {
    const { data } = await api.post(`/auth/${path}`, body);
    localStorage.setItem('bi_token', data.token);
    setUser(data.user);
  };

  const logout = () => { localStorage.removeItem('bi_token'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, logout, login: (b) => authenticate('login', b), register: (b) => authenticate('register', b) }}>
      {children}
    </AuthContext.Provider>
  );
}
