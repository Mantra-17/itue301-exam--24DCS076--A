import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Read the saved session once, so a page refresh keeps the user logged in
function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('swiftparcel-auth'));
    if (saved && saved.token) return saved;
  } catch {
    // ignore broken data, start logged out
  }
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSession);

  function login(token, customer) {
    const session = { customer, token, role: customer.role };
    setAuth(session);
    localStorage.setItem('swiftparcel-auth', JSON.stringify(session));
  }

  function logout() {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('swiftparcel-auth');
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
