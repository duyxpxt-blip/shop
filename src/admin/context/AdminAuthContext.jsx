import React, { createContext, useContext, useEffect, useState } from 'react';

const AdminAuthContext = createContext();

const ADMIN_USER_KEY = 'noir_atelier_admin_console_user_v2';
const ADMIN_TOKEN_KEY = 'noir_atelier_admin_console_token_v2';

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(ADMIN_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminUser) {
      sessionStorage.setItem(ADMIN_USER_KEY, JSON.stringify(adminUser));
    } else {
      sessionStorage.removeItem(ADMIN_USER_KEY);
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  }, [adminUser]);

  const getToken = () => sessionStorage.getItem(ADMIN_TOKEN_KEY);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: (email || '').trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (data.success && data.token && data.user?.role === 'admin') {
        sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        setAdminUser(data.user);
        setLoading(false);
        return { success: true, user: data.user };
      }
      setLoading(false);
      return { success: false, message: data.message || 'Đăng nhập quản trị thất bại.' };
    } catch {
      setLoading(false);
      return { success: false, message: 'Không kết nối được máy chủ. Chạy npm run server.' };
    }
  };

  const logout = () => {
    setAdminUser(null);
    sessionStorage.removeItem(ADMIN_USER_KEY);
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAdminLoggedIn: Boolean(adminUser && adminUser.role === 'admin'),
        loading,
        login,
        logout,
        getToken,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth phải dùng trong AdminAuthProvider');
  return ctx;
}
