import { createContext, useContext, useState } from 'react';
import { loginUser, registerUser } from '../services/api';

const AuthContext = createContext();

const dashboardByRole = {
  Mother: '/mother/dashboard',
  FCHV: '/fchv/dashboard',
  'Health Post Staff': '/staff/dashboard',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  async function login(email, password, role) {
    const data = await loginUser({ email, password, role });
    saveSession(data);
    return data.user;
  }

  async function register(formData) {
    const data = await registerUser(formData);
    saveSession(data);
    return data.user;
  }

  function saveSession(data) {
    localStorage.setItem('accessToken', data.access);
    localStorage.setItem('refreshToken', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  }

  function dashboardPath(role = user?.role) {
    return dashboardByRole[role] || '/login';
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, dashboardPath, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
