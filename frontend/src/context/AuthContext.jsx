import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('swiftparcel_customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token'));
  const role = customer?.role || null;

  const login = (response) => {
    localStorage.setItem('swiftparcel_token', response.token);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(response.customer));
    setToken(response.token);
    setCustomer(response.customer);
  };

  const logout = () => {
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_customer');
    setToken(null);
    setCustomer(null);
  };

  const value = useMemo(() => ({ customer, token, role, login, logout }), [customer, token, role]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
