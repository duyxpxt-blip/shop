import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function AdminLogin() {
  const { login, loading } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    const res = await login(email.trim(), password);
    if (!res.success) {
      setError(res.message || 'Đăng nhập thất bại.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-neutral-800 border border-neutral-700 mb-4">
            <ShieldCheck size={28} className="text-neutral-200" />
          </div>
          <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500 mb-1">NOIR ATELIER</p>
          <h1 className="text-xl font-serif font-medium text-neutral-100">Cổng Quản Trị</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#141414] border border-neutral-800 rounded-2xl p-6 space-y-4">
          {error && (
            <div className="flex items-start space-x-2 bg-red-950/40 border border-red-800/50 rounded-xl p-3 text-red-400 text-xs">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
              Email quản trị
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@noir.vn"
                className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 pr-10 rounded-xl focus:outline-none focus:border-neutral-500 placeholder-neutral-600"
              />
              <Mail size={14} className="absolute right-3.5 top-3.5 text-neutral-600" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 pr-10 rounded-xl focus:outline-none focus:border-neutral-500 placeholder-neutral-600"
              />
              <Lock size={14} className="absolute right-3.5 top-3.5 text-neutral-600" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-neutral-100 hover:bg-white disabled:opacity-50 text-neutral-900 font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>ĐANG XÁC THỰC...</span>
              </>
            ) : (
              <span>ĐĂNG NHẬP QUẢN TRỊ</span>
            )}
          </button>

          <div className="pt-2 border-t border-neutral-800">
            <p className="text-[10px] text-neutral-600 text-center">
              Tài khoản mẫu: <span className="text-neutral-500">admin@noir.vn / 123456</span>
            </p>
          </div>
        </form>

        <p className="text-center text-[10px] text-neutral-700 mt-6">
          © 2026 NOIR ATELIER · Dành riêng cho nhân viên nội bộ
        </p>
      </div>
    </div>
  );
}
