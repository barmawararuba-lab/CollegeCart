import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authService.getCurrentUser());

  useEffect(() => {
    const handleExpiredSession = (event) => {
      if (localStorage.getItem('collegecart_token') !== event.detail?.token) return;
      authService.logout();
      setUser({ isLoggedIn: false });
    };
    window.addEventListener('collegecart:session-expired', handleExpiredSession);
    return () => window.removeEventListener('collegecart:session-expired', handleExpiredSession);
  }, []);

  const login = (userData, token) => {
    const role = userData.role || 'student';
    const next = {
      ...userData,
      isLoggedIn: true,
      role,
      approvalStatus: userData.approvalStatus || (role === 'vendor' ? 'pending' : 'approved'),
    };
    authService.setSession(next, token);
    setUser(next);
  };

  const logout = () => {
    authService.logout();
    setUser({ isLoggedIn: false });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
