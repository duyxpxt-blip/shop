import React, { useState } from 'react';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShoppingBag, 
  ChevronRight, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Lock,
  ArrowLeft,
  Tag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';

export default function CartPage({ onNavigate, onSelectProduct }) {
  const { cartItems, totalCount, subtotal, updateQuantity, removeFromCart } = useCart();
  const { currentUser, openLogin } = useAuth();

  const [voucherCode, setVoucherCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherMessage, setVoucherMessage] = useState(null);

  // Mốc miễn phí vận chuyển: 500.000₫
  const freeShippingThreshold = 500000;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShip = Math.max(0, freeShippingThreshold - subtotal);
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 30000;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  // Áp dụng mã giảm giá
  const handleApplyVoucher = (e) => {
    e.preventDefault();
    const code = voucherCode.trim().toUpperCase();
    if (code === 'NOIR10') {
      const discount = Math.round(subtotal * 0.1);
      setDiscountAmount(discount);
      setVoucherMessage({ type: 'success', text: `Đã áp dụng mã NOIR10: Giảm 10% (-${formatCurrency(discount)})` });
    } else if (code === 'FREESHIP') {
      setDiscountAmount(shippingFee);
      setVoucherMessage({ type: 'success', text: 'Đã áp dụng mã FREESHIP: Miễn phí vận chuyển' });
    } else {
      setDiscountAmount(0);
      setVoucherMessage({ type: 'error', text: 'Mã giảm giá không hợp lệ hoặc đã hết hạn.' });
    }
  };

  // Tiến hành thanh toán
  const handleProceedCheckout = () => {
    if (!currentUser) {
      openLogin();
      return;
    }
    onNavigate('checkout');
  };

  // Nếu giỏ hàng trống
  if (cartItems.length === 0) {
    return (
      <div className="bg-[#FAF9F6] min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white border border-neutral-200/80 rounded-3xl p-8 sm:p-12 text-center shadow-sm animate-fade-in">
          <div className="w-20 h-20 bg-neutral-100 text-neutral-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={36} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-400">
            GIỎ HÀNG CỦA BẠN
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-neutral-900 mt-2 mb-3">
            Hiện đang trống
          </h2>
          <p className="text-xs text-neutral-500 leading-relaxed mb-8">
            Chưa có sản phẩm nào được chọn. Hãy khám phá bộ sưu tập thời trang tối giản mới nhất của NOIR ATELIER.
          </p>
          <button
            onClick={() => onNavigate('home')}
            className="w-full py-4 bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-[0.2em] rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center space-x-2"
          >
            <span>KHÁM PHÁ BỘ SƯU TẬP</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* BREADCRUMB */}
        <div className="flex items-center space-x-2 text-xs text-neutral-500 mb-6">
          <button 
            onClick={() => onNavigate('home')}
            className="hover:text-black transition-colors flex items-center space-x-1"
          >
            <ArrowLeft size={13} />
            <span>Tiếp tục mua hàng</span>
          </button>
          <ChevronRight size={12} className="text-neutral-400" />
          <span className="text-black font-semibold">Giỏ hàng của bạn ({totalCount} món)</span>
        </div>

        {/* THANH TIẾN ĐỘ MIỄN PHÍ VẬN CHUYỂN */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 mb-8 shadow-2xs">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center space-x-2">
              <Truck size={16} className="text-neutral-900" />
              <span className="font-semibold text-neutral-900">
                {subtotal >= freeShippingThreshold ? (
                  <span className="text-emerald-700 font-bold">
                    ✓ Đơn hàng của bạn đủ điều kiện MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC!
                  </span>
                ) : (
                  <span>
                    Mua thêm <strong className="text-black font-bold">{formatCurrency(remainingForFreeShip)}</strong> để được <strong className="text-emerald-700">MIỄN PHÍ VẬN CHUYỂN</strong>
                  </span>
                )}
              </span>
            </div>
            <span className="text-[11px] font-bold text-neutral-500">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 rounded-full ${
                subtotal >= freeShippingThreshold ? 'bg-emerald-600' : 'bg-neutral-900'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* CỘT TRÁI (8 CỘT): DANH SÁCH SẢN PHẨM TRONG GIỎ HÀNG */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
              <div className="hidden sm:grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider text-neutral-400 pb-4 border-b border-neutral-100">
                <span className="col-span-6">Sản phẩm</span>
                <span className="col-span-2 text-center">Đơn giá</span>
                <span className="col-span-2 text-center">Số lượng</span>
                <span className="col-span-2 text-right">Tổng</span>
              </div>

              <div className="divide-y divide-neutral-100">
                {cartItems.map((item) => (
                  <div key={item.cartKey} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    
                    {/* Cột 1: Ảnh + Tên + Thuộc tính (6 cột) */}
                    <div className="sm:col-span-6 flex items-center space-x-4">
                      <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0 border border-neutral-200/60 shadow-2xs group relative">
                        <img 
                          src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80'} 
                          alt={item.name} 
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-neutral-900 line-clamp-1 hover:text-black">
                          {item.name}
                        </h3>

                        <div className="flex items-center space-x-2 mt-1.5 text-[11px]">
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 font-medium">
                            <span 
                              className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block" 
                              style={{ backgroundColor: item.colorHex || '#111' }}
                            />
                            <span>{item.color}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 font-semibold uppercase">
                            Size {item.size}
                          </span>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.cartKey)}
                          className="text-[11px] text-neutral-400 hover:text-red-600 transition-colors mt-2.5 flex items-center space-x-1"
                        >
                          <Trash2 size={12} />
                          <span>Xóa sản phẩm</span>
                        </button>
                      </div>
                    </div>

                    {/* Cột 2: Đơn giá (2 cột) */}
                    <div className="sm:col-span-2 text-left sm:text-center">
                      <span className="sm:hidden text-xs text-neutral-400 mr-2">Đơn giá:</span>
                      <span className="text-xs font-bold text-neutral-900">
                        {formatCurrency(item.price)}
                      </span>
                    </div>

                    {/* Cột 3: Tăng giảm số lượng (2 cột) */}
                    <div className="sm:col-span-2 flex sm:justify-center">
                      <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50 overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, -1)}
                          disabled={item.quantity <= 1}
                          className="p-1.5 text-neutral-600 hover:bg-neutral-200/60 disabled:opacity-30 transition-colors"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-black">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, 1)}
                          className="p-1.5 text-neutral-600 hover:bg-neutral-200/60 transition-colors"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>

                    {/* Cột 4: Thành tiền (2 cột) */}
                    <div className="sm:col-span-2 text-left sm:text-right">
                      <span className="sm:hidden text-xs text-neutral-400 mr-2">Thành tiền:</span>
                      <span className="text-xs sm:text-sm font-extrabold text-black">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* CAM KẾT DỊCH VỤ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white border border-neutral-200/70 p-4 rounded-xl flex items-center space-x-3 text-xs">
                <Truck size={20} className="text-neutral-800 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-neutral-900">Giao hàng toàn quốc</h4>
                  <p className="text-[11px] text-neutral-500">Miễn phí ship đơn từ 500k</p>
                </div>
              </div>
              <div className="bg-white border border-neutral-200/70 p-4 rounded-xl flex items-center space-x-3 text-xs">
                <RotateCcw size={20} className="text-neutral-800 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-neutral-900">Đổi hàng 15 ngày</h4>
                  <p className="text-[11px] text-neutral-500">Đổi size tận nơi thuận tiện</p>
                </div>
              </div>
              <div className="bg-white border border-neutral-200/70 p-4 rounded-xl flex items-center space-x-3 text-xs">
                <ShieldCheck size={20} className="text-neutral-800 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-neutral-900">100% Chính hãng</h4>
                  <p className="text-[11px] text-neutral-500">Cam kết chất lượng chuẩn mực</p>
                </div>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (4 CỘT): TỔNG HỢP THANH TOÁN & MÃ GIẢM GIÁ */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] pb-3 border-b border-neutral-100">
                TÓM TẮT ĐƠN HÀNG
              </h3>

              {/* MÃ GIẢM GIÁ */}
              <form onSubmit={handleApplyVoucher} className="space-y-2">
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Tag size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Mã giảm giá (NOIR10 / FREESHIP)"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/10 uppercase font-semibold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-2xs"
                  >
                    Áp dụng
                  </button>
                </div>
                {voucherMessage && (
                  <p className={`text-[11px] font-medium ${
                    voucherMessage.type === 'success' ? 'text-emerald-600' : 'text-red-500'
                  }`}>
                    {voucherMessage.text}
                  </p>
                )}
              </form>

              {/* BẢNG TÍNH TIỀN */}
              <div className="space-y-3 pt-3 border-t border-neutral-100 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Tổng tiền hàng ({totalCount} món):</span>
                  <span className="font-semibold text-black">{formatCurrency(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Mã giảm giá:</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-neutral-600">
                  <span>Phí vận chuyển:</span>
                  <span className="font-semibold text-black">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700 font-bold uppercase">Miễn phí</span>
                    ) : (
                      formatCurrency(shippingFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between border-t border-neutral-200 pt-3 text-sm font-bold text-black">
                  <span>TỔNG THANH TOÁN:</span>
                  <span className="text-base font-extrabold text-neutral-950">{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              {/* CẢNH BÁO BẮT BUỘC ĐĂNG NHẬP */}
              {!currentUser && (
                <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-xl text-amber-900 text-xs flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <Lock size={13} className="text-amber-700 flex-shrink-0" />
                    <span>Cần đăng nhập để thanh toán</span>
                  </div>
                  <button 
                    onClick={openLogin}
                    className="font-bold underline text-black hover:text-neutral-700 uppercase text-[10px] tracking-wider"
                  >
                    Đăng nhập
                  </button>
                </div>
              )}

              {/* NÚT TIẾN HÀNH THANH TOÁN */}
              <button
                onClick={handleProceedCheckout}
                className="w-full py-4 bg-black hover:bg-neutral-800 active:scale-[0.99] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                {!currentUser ? (
                  <>
                    <Lock size={14} />
                    <span>ĐĂNG NHẬP ĐỂ TIẾP TỤC</span>
                  </>
                ) : (
                  <>
                    <span>TIẾN HÀNH ĐẶT HÀNG</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center space-x-2 text-[11px] text-neutral-400 pt-1">
                <ShieldCheck size={14} />
                <span>Bảo mật giao dịch mã hóa 256-bit SSL</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
