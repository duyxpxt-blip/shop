import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Mail,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  UserCheck,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    authLoading,
    login,
    register,
    verifyEmail,
    resendOtp,
    pendingVerifyEmail,
  } = useAuth();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(60);
  const otpRefs = useRef([]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (authMode === 'verify') {
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(60);
      setError('');
      // Tự động xóa form đăng ký sạch sẽ để bảo mật
      setRegFullName('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
    }
  }, [authMode, pendingVerifyEmail]);

  useEffect(() => {
    if (authMode !== 'verify' || resendSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setResendSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [authMode, resendSeconds]);

  if (!isAuthModalOpen) return null;

  const handleCloseModal = () => {
    setIsAuthModalOpen(false);
    setError('');
    setSuccess('');
    setRegFullName('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');
    setLoginPassword('');
  };

  const handleSwitchTab = (mode) => {
    setAuthMode(mode);
    setError('');
    setSuccess('');
    setRegPassword('');
    setRegConfirmPassword('');
    setLoginPassword('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const emailTrimmed = loginEmail.trim();
    if (!emailTrimmed || !loginPassword) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrimmed)) {
      setError('Địa chỉ email không đúng định dạng. Ví dụ: tenban@example.com');
      return;
    }

    const res = await login(emailTrimmed, loginPassword);
    if (res && res.code === 'EMAIL_NOT_VERIFIED') {
      setSuccess(res.message || 'Tài khoản chưa xác thực email.');
      return;
    }
    if (res && res.success) {
      setSuccess(`Đăng nhập thành công! Chào mừng ${res.user?.name || 'bạn'}.`);
      setTimeout(() => {
        setIsAuthModalOpen(false);
        setSuccess('');
      }, 700);
    } else {
      setError(res?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const nameTrimmed = regFullName.trim();
    const emailTrimmed = regEmail.trim();

    if (!nameTrimmed) {
      setError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (nameTrimmed.length < 2) {
      setError('Họ và tên phải có ít nhất 2 ký tự.');
      return;
    }
    if (!emailTrimmed) {
      setError('Vui lòng nhập địa chỉ email.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrimmed)) {
      setError('Địa chỉ email không đúng định dạng. Ví dụ: tenban@example.com');
      return;
    }
    if (!regPassword) {
      setError('Vui lòng tạo mật khẩu bảo vệ.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự để đảm bảo an toàn.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    const res = await register(nameTrimmed, emailTrimmed, regPassword);
    
    // Tự động xóa form biểu mẫu đăng ký ngay lập tức khi gửi thành công
    setRegFullName('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');

    if (res && res.requiresVerification) {
      setSuccess(res.message || 'Đã tạo tài khoản thành công. Vui lòng nhập mã OTP.');
      return;
    }
    if (res && res.success) {
      setSuccess(res.message);
    } else {
      setError(res?.message || 'Đăng ký tài khoản thất bại. Vui lòng thử lại.');
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    text.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setOtpDigits(next);
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setError('Vui lòng nhập đủ 6 chữ số OTP.');
      return;
    }
    const res = await verifyEmail(pendingVerifyEmail, otp);
    if (!res.success) {
      setError(res.message || 'Mã OTP không đúng.');
    }
  };

  const handleResend = async () => {
    if (resendSeconds > 0) return;
    const res = await resendOtp(pendingVerifyEmail);
    if (res.success) {
      setSuccess(res.message || 'Đã gửi lại mã OTP.');
      setResendSeconds(res.retryAfter || 60);
      setError('');
    } else {
      setError(res.message || 'Không thể gửi lại mã.');
      if (res.retryAfter) setResendSeconds(res.retryAfter);
    }
  };

  const title =
    authMode === 'login'
      ? 'Tài Khoản Khách Hàng'
      : authMode === 'register'
        ? 'Đăng Ký Thành Viên'
        : 'Xác Thực Email';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="fixed inset-0" onClick={handleCloseModal}></div>

      <div className="relative bg-white w-full max-w-md p-6 sm:p-8 shadow-2xl rounded-3xl z-10 border border-neutral-100">
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-full transition-all cursor-pointer"
          aria-label="Đóng"
        >
          <X size={18} />
        </button>

        <div className="text-center mb-5">
          <span className="text-[10px] font-bold tracking-widest uppercase bg-neutral-100 text-neutral-600 px-3 py-1 rounded-full border border-neutral-200">
            Cổng Khách Hàng Mua Sắm
          </span>
          <h3 className="font-serif text-xl font-bold text-neutral-900 mt-2">{title}</h3>
        </div>

        {authMode !== 'verify' && (
          <div className="flex bg-neutral-100/90 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => handleSwitchTab('login')}
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider text-center rounded-xl transition-all cursor-pointer ${
                authMode === 'login' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-black'
              }`}
            >
              ĐĂNG NHẬP
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('register')}
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider text-center rounded-xl transition-all cursor-pointer ${
                authMode === 'register' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-black'
              }`}
            >
              ĐĂNG KÝ
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center space-x-2 animate-fade-in">
            <AlertCircle size={16} className="shrink-0" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-fade-in">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span className="font-semibold leading-relaxed">{success}</span>
          </div>
        )}

        {authMode === 'verify' ? (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <p className="text-xs text-neutral-600 text-center leading-relaxed">
              Nhập mã 6 chữ số đã gửi tới <strong>{pendingVerifyEmail}</strong>
            </p>
            <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpRefs.current[index] = el;
                  }}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="w-11 h-12 text-center text-lg font-bold border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10"
                  aria-label={`OTP chữ số ${index + 1}`}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-black hover:bg-neutral-800 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              {authLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>ĐANG XÁC THỰC...</span>
                </>
              ) : (
                <span>XÁC THỰC EMAIL</span>
              )}
            </button>
            <div className="text-center text-xs text-neutral-500">
              {resendSeconds > 0 ? (
                <span>Gửi lại mã sau {resendSeconds}s</span>
              ) : (
                <button type="button" onClick={handleResend} className="font-semibold text-black hover:underline">
                  Gửi lại mã OTP
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleSwitchTab('login')}
              className="w-full text-[11px] text-neutral-500 hover:text-black"
            >
              Quay lại đăng nhập
            </button>
          </form>
        ) : authMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Email khách hàng
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="khachhang@noir.vn hoặc email của bạn"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full text-xs p-3.5 pr-10 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                />
                <Mail size={16} className="absolute right-3.5 top-3.5 text-neutral-400" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Mật khẩu</label>
                <button
                  type="button"
                  onClick={() => alert('Mật khẩu dùng thử mặc định là: 123456')}
                  className="text-[11px] text-neutral-400 hover:text-black font-medium"
                >
                  Quên mật khẩu?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full text-xs p-3.5 pr-10 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3.5 top-3.5 text-neutral-400 hover:text-black cursor-pointer"
                  title={showLoginPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-black hover:bg-neutral-800 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all active:scale-[0.99] flex items-center justify-center space-x-2 cursor-pointer mt-2"
            >
              {authLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>ĐANG ĐĂNG NHẬP...</span>
                </>
              ) : (
                <span>ĐĂNG NHẬP KHÁCH HÀNG</span>
              )}
            </button>

            <div className="mt-5 pt-5 border-t border-neutral-100">
              <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest mb-2.5 text-center">
                Điền nhanh tài khoản khách hàng dùng thử
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoginEmail('khachhang@noir.vn');
                  setLoginPassword('123456');
                  setError('');
                }}
                className="w-full py-2.5 px-3 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 rounded-xl text-[11px] font-semibold text-neutral-700 flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <UserCheck size={14} className="text-blue-600" />
                <span>Khách hàng mẫu: khachhang@noir.vn (123456)</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Họ và tên của bạn *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Hoàng Tuấn Anh"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  className="w-full text-xs p-3.5 pr-10 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                />
                <User size={16} className="absolute right-3.5 top-3.5 text-neutral-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Địa chỉ Email *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full text-xs p-3.5 pr-10 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                />
                <Mail size={16} className="absolute right-3.5 top-3.5 text-neutral-400" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                  Mật khẩu (≥ 6 ký tự) *
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full text-xs p-3.5 pr-8 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-2.5 top-3.5 text-neutral-400 hover:text-black cursor-pointer"
                  >
                    {showRegPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                  Xác nhận mật khẩu *
                </label>
                <div className="relative">
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full text-xs p-3.5 pr-8 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-2.5 top-3.5 text-neutral-400 hover:text-black cursor-pointer"
                  >
                    {showRegConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-black hover:bg-neutral-800 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-md transition-all active:scale-[0.99] flex items-center justify-center space-x-2 cursor-pointer mt-2"
            >
              {authLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>ĐANG TẠO TÀI KHOẢN...</span>
                </>
              ) : (
                <span>TẠO TÀI KHOẢN MỚI</span>
              )}
            </button>

            <p className="text-[11px] text-neutral-400 text-center leading-relaxed pt-2">
              Bằng việc đăng ký, bạn đồng ý với các điều khoản bảo mật & chính sách dịch vụ của NOIR ATELIER.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
