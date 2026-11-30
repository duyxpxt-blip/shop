import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const AUTH_STORAGE_KEY = 'noir_atelier_user_v1';
const TOKEN_STORAGE_KEY = 'noir_atelier_token_v1';

const API_BASE = '/api/auth';

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      const saved = sessionStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'verify'
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
    } else {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [currentUser]);

  const persistSession = (user, token) => {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    setCurrentUser(user);
  };

  const verifyAccount = async (email) => {
    if (!email) return { success: false, exists: false, message: 'Email không hợp lệ.' };
    try {
      const res = await fetch(`${API_BASE}/verify-account`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return await res.json();
    } catch (err) {
      console.error('Lỗi kết nối kiểm tra tài khoản:', err.message);
      return {
        success: false,
        exists: false,
        message: 'Không thể kết nối đến máy chủ cơ sở dữ liệu để xác thực tài khoản.',
      };
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.email) {
      verifyAccount(currentUser.email).then((res) => {
        if (!res || !res.exists) {
          console.warn('Tài khoản đã lưu trong máy không tồn tại trên database, tự động đăng xuất.');
          setCurrentUser(null);
        }
      });
    }
  }, []);

  const openVerifyStep = (email) => {
    setPendingVerifyEmail((email || '').trim().toLowerCase());
    setAuthMode('verify');
    setIsAuthModalOpen(true);
  };

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: (email || '').trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();

      if (data.code === 'EMAIL_NOT_VERIFIED') {
        openVerifyStep(data.email || email);
        setAuthLoading(false);
        return {
          success: false,
          code: 'EMAIL_NOT_VERIFIED',
          email: data.email || email,
          message: data.message,
        };
      }

      if (data.success && data.user && data.token) {
        persistSession(data.user, data.token);
        setAuthLoading(false);
        return { success: true, user: data.user, message: data.message };
      }

      setAuthLoading(false);
      return {
        success: false,
        message: data.message || 'Đăng nhập thất bại. Tài khoản không tồn tại hoặc mật khẩu sai!',
      };
    } catch (err) {
      console.error('Lỗi kết nối API đăng nhập:', err.message);
      setAuthLoading(false);
      return {
        success: false,
        message: 'Không thể kết nối đến máy chủ. Hãy chạy backend (npm run server) và frontend (npm run dev).',
      };
    }
  };

  const register = async (fullName, email, password, phone = '', address = '') => {
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: (fullName || '').trim(),
          email: (email || '').trim().toLowerCase(),
          password,
          phone,
          address,
        }),
      });
      const data = await res.json();

      if (data.success && data.requiresVerification) {
        openVerifyStep(data.email || email);
        setAuthLoading(false);
        return {
          success: true,
          requiresVerification: true,
          email: data.email || email,
          message: data.message,
        };
      }

      setAuthLoading(false);
      return { success: false, message: data.message || 'Đăng ký thất bại.' };
    } catch (err) {
      console.error('Lỗi đăng ký tài khoản:', err.message);
      setAuthLoading(false);
      return {
        success: false,
        message: 'Không thể kết nối đến máy chủ backend để tạo tài khoản.',
      };
    }
  };

  const verifyEmail = async (email, otp) => {
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: (email || pendingVerifyEmail || '').trim().toLowerCase(),
          otp,
        }),
      });
      const data = await res.json();

      if (data.success && data.user && data.token) {
        persistSession(data.user, data.token);
        setAuthLoading(false);
        setIsAuthModalOpen(false);
        setAuthMode('login');
        return { success: true, user: data.user, message: data.message };
      }

      setAuthLoading(false);
      return { success: false, code: data.code, message: data.message || 'Xác thực OTP thất bại.' };
    } catch (err) {
      setAuthLoading(false);
      return { success: false, message: 'Không thể kết nối máy chủ để xác thực OTP.' };
    }
  };

  const resendOtp = async (email) => {
    try {
      const res = await fetch(`${API_BASE}/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: (email || pendingVerifyEmail || '').trim().toLowerCase() }),
      });
      const data = await res.json();
      return {
        success: Boolean(data.success),
        retryAfter: data.retryAfter || 60,
        message: data.message,
      };
    } catch {
      return { success: false, message: 'Không thể gửi lại mã OTP.' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const openLogin = () => {
    setAuthMode('login');
    setIsAuthModalOpen(true);
  };

  const openRegister = () => {
    setAuthMode('register');
    setIsAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        pendingVerifyEmail,
        setPendingVerifyEmail,
        authLoading,
        login,
        register,
        verifyEmail,
        resendOtp,
        verifyAccount,
        logout,
        openLogin,
        openRegister,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng trong AuthProvider');
  return context;
};
