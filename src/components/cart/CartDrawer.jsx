import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Lock } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/format';

export default function CartDrawer({ onCheckout, onViewCartPage }) {
  const { currentUser, openLogin } = useAuth();
  const { 
    cartItems, 
    totalCount, 
    subtotal, 
    isDrawerOpen, 
    setIsDrawerOpen, 
    updateQuantity, 
    removeFromCart 
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Nền tối mờ phía sau */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={() => setIsDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        {/* Panel trượt từ bên phải */}
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between animate-slide-left border-l border-neutral-200/80">
          
          {/* HEADER CỦA PANEL */}
          <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-white">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">
                GIỎ HÀNG
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Bạn đang có <strong className="text-black font-semibold">{totalCount}</strong> sản phẩm trong giỏ hàng
              </p>
            </div>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-full transition-all"
              aria-label="Đóng giỏ hàng"
            >
              <X size={18} />
            </button>
          </div>

          {/* DANH SÁCH SẢN PHẨM TRONG GIỎ */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cartItems.length > 0 ? (
              cartItems.map((item) => (
                <div key={item.cartKey} className="p-3 bg-[#FAF9F7] rounded-xl border border-neutral-200/60 flex space-x-3.5">
                  {/* Ảnh sản phẩm */}
                  <img
                    src={item.image || '/images/placeholder-product.svg'}
                    alt={`${item.name} - Màu ${item.color || ''}`}
                    width="80"
                    height="96"
                    className="w-20 h-24 object-cover object-top rounded-lg bg-neutral-200/50 flex-shrink-0"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/placeholder-product.svg';
                    }}
                  />

                  {/* Chi tiết sản phẩm */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <h4 className="text-xs font-semibold text-neutral-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.cartKey)}
                          className="text-neutral-400 hover:text-red-600 transition-colors p-1"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      {/* Màu & Size */}
                      <p className="text-[11px] text-neutral-500 mt-1">
                        Phân loại: <span className="font-medium text-neutral-800">{item.color}</span> / Size <span className="font-medium text-neutral-800">{item.size}</span>
                      </p>

                      {/* Đơn giá */}
                      <p className="text-xs font-bold text-neutral-950 mt-1">
                        {formatCurrency(item.price)}
                      </p>
                    </div>

                    {/* Bộ tăng giảm số lượng */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-200/60">
                      <div className="flex items-center border border-neutral-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                        <button
                          onClick={() => updateQuantity(item.cartKey, -1)}
                          disabled={item.quantity <= 1}
                          className="px-2 py-1 hover:bg-neutral-100 disabled:opacity-30 text-neutral-600 transition-colors"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-black">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.cartKey, 1)}
                          className="px-2 py-1 hover:bg-neutral-100 text-neutral-600 transition-colors"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      
                      <span className="text-[11px] text-neutral-500">
                        Tổng: <strong className="text-neutral-950 font-bold">{formatCurrency(item.price * item.quantity)}</strong>
                      </span>
                    </div>

                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                  <ShoppingBag size={28} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-800">Giỏ hàng của bạn đang trống</p>
                  <p className="text-xs text-neutral-400 mt-1">Hãy khám phá bộ sưu tập và chọn sản phẩm ưng ý.</p>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-6 py-2.5 bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-neutral-800 transition-all shadow-sm"
                >
                  Mua sắm ngay
                </button>
              </div>
            )}
          </div>

          {/* PHẦN ĐÁY PANEL: TỔNG TIỀN TẠM TÍNH & NÚT TIẾN HÀNH ĐẶT HÀNG */}
          {cartItems.length > 0 && (
            <div className="p-5 border-t border-neutral-200/70 bg-[#FAF9F7] space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                  TỔNG TIỀN TẠM TÍNH
                </span>
                <span className="text-base font-bold text-neutral-950 tracking-tight">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-light">
                Phí vận chuyển và mã giảm giá sẽ được áp dụng ở bước thanh toán.
              </p>

              {/* CẢNH BÁO BẮT BUỘC ĐĂNG NHẬP */}
              {!currentUser && (
                <div className="p-2.5 bg-amber-50 border border-amber-200/90 rounded-xl text-amber-900 text-xs flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <Lock size={13} className="text-amber-700 flex-shrink-0" />
                    <span>Cần đăng nhập để thanh toán</span>
                  </div>
                  <button 
                    onClick={() => { setIsDrawerOpen(false); openLogin(); }}
                    className="font-bold underline text-black hover:text-neutral-700 uppercase text-[10px] tracking-wider"
                  >
                    Đăng nhập
                  </button>
                </div>
              )}

              {/* NÚT ĐEN "TIẾN HÀNH ĐẶT HÀNG": Bắt buộc có tài khoản */}
              <button
                onClick={() => {
                  if (!currentUser) {
                    setIsDrawerOpen(false);
                    openLogin();
                    return;
                  }
                  setIsDrawerOpen(false);
                  if (onCheckout) onCheckout();
                }}
                className="w-full py-3.5 bg-black hover:bg-neutral-800 active:scale-[0.99] text-white font-semibold text-xs uppercase tracking-[0.18em] rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                <span>TIẾN HÀNH ĐẶT HÀNG</span>
                <ArrowRight size={14} />
              </button>

              {/* LINK "Xem chi tiết giỏ hàng →" */}
              <div className="text-center pt-1">
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    if (onViewCartPage) onViewCartPage();
                  }}
                  className="text-xs font-medium text-neutral-600 hover:text-black hover:underline"
                >
                  Xem chi tiết giỏ hàng →
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
