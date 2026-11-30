import React from 'react';
import { Phone, User, ShoppingBag, LogOut } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function TopBar({ onNavigate }) {
  const { totalCount, setIsDrawerOpen } = useCart();
  const { currentUser, openLogin, logout } = useAuth();

  return (
    <div className="w-full bg-[#121212] text-[#E0E0E0] text-[11px] sm:text-xs py-2 px-4 sm:px-8 border-b border-neutral-800 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Hotline bên trái */}
        <div className="flex items-center space-x-2 tracking-wider">
          <Phone size={13} className="text-neutral-400" />
          <span>Hotline hỗ trợ: <strong className="text-white font-semibold">1900 8866</strong> (08:30 - 22:00)</span>
        </div>

        {/* Tài khoản khách & Giỏ hàng bên phải */}
        <div className="flex items-center space-x-4 sm:space-x-5 tracking-wider">
          {/* TÀI KHOẢN KHÁCH HÀNG */}
          {currentUser ? (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <span className="text-neutral-400 hidden sm:inline">Khách hàng:</span>
              <span className="font-semibold text-white uppercase max-w-[120px] truncate" title={currentUser.name}>
                {currentUser.name}
              </span>
              <button 
                onClick={logout}
                title="Đăng xuất tài khoản khách hàng"
                className="flex items-center space-x-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut size={12} />
                <span className="text-[10px] hidden sm:inline">Thoát</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={openLogin}
              className="flex items-center space-x-1.5 text-neutral-300 hover:text-white transition-colors uppercase font-medium cursor-pointer"
            >
              <User size={13} />
              <span>Đăng nhập</span>
            </button>
          )}

          <div className="h-3 w-[1px] bg-neutral-700"></div>

          {/* Giỏ hàng với số lượng màu đỏ */}
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center space-x-1.5 group hover:text-white transition-colors uppercase font-medium"
          >
            <ShoppingBag size={14} className="group-hover:scale-110 transition-transform text-white" />
            <span>Giỏ hàng</span>
            <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold bg-[#E11D48] text-white rounded-full leading-none">
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
