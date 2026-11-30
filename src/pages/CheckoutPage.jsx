import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { 
  ChevronRight, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle2, 
  ShieldCheck, 
  Truck, 
  CreditCard,
  ArrowLeft,
  Lock,
  User,
  AlertCircle
} from 'lucide-react';

const VIETNAM_PROVINCES = [
  'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
  'An Giang', 'Bà Rịa - Vũng Tàu', 'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu',
  'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương', 'Bình Phước',
  'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông',
  'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang',
  'Hà Nam', 'Hà Tĩnh', 'Hải Dương', 'Hậu Giang', 'Hòa Bình',
  'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
  'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định',
  'Nghệ An', 'Ninh Bình', 'Ninh Thuận', 'Phú Thọ', 'Phú Yên',
  'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị',
  'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên',
  'Thanh Hóa', 'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh', 'Tuyên Quang',
  'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái'
];

export default function CheckoutPage({ onNavigate, onBackToShopping }) {
  const { cartItems, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { currentUser, openLogin, verifyAccount, logout } = useAuth();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    province: 'Hà Nội',
    district: '',
    ward: '',
    note: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('cod'); // 'cod' | 'banking'
  const [voucherCode, setVoucherCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherMessage, setVoucherMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [isVerifyingAccount, setIsVerifyingAccount] = useState(false);

  // Tự động điền thông tin khách hàng từ tài khoản database khi đăng nhập
  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || currentUser.name || '',
        email: currentUser.email || prev.email || '',
        phone: prev.phone || currentUser.phone || '',
        address: prev.address || currentUser.address || ''
      }));
    }
  }, [currentUser]);

  // Phí vận chuyển: Đơn >= 500k miễn phí ship, dưới 500k phí 30.000₫
  const shippingFee = subtotal >= 500000 || subtotal === 0 ? 0 : 30000;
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

  // Validate Form
  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = 'Vui lòng nhập họ và tên của bạn.';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Vui lòng nhập số điện thoại liên lạc.';
    } else if (!/(0[3|5|7|8|9])+([0-9]{8})\b/.test(formData.phone.replace(/\s+/g, ''))) {
      errs.phone = 'Số điện thoại không đúng định dạng (10 chữ số).';
    }
    if (!formData.address.trim()) {
      errs.address = 'Vui lòng nhập địa chỉ nhận hàng chi tiết.';
    }
    if (!formData.district.trim()) {
      errs.district = 'Vui lòng nhập Quận / Huyện.';
    }
    if (!formData.ward.trim()) {
      errs.ward = 'Vui lòng nhập Phường / Xã.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Hoàn tất đơn hàng: BẮT BUỘC ĐÃ ĐĂNG NHẬP VÀ XÁC THỰC CÓ TRONG DATABASE
  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert('Giỏ hàng của bạn đang trống!');
      return;
    }

    // 1. KIỂM TRA ĐÃ ĐĂNG NHẬP CHƯA
    if (!currentUser) {
      alert('⚠️ Bạn phải đăng nhập tài khoản thì mới được thanh toán!');
      openLogin();
      return;
    }

    // 2. KIỂM TRA TÀI KHOẢN ĐÓ CÓ TRONG DATABASE CHƯA
    setIsVerifyingAccount(true);
    const verifyResult = await verifyAccount(currentUser.email);
    setIsVerifyingAccount(false);

    if (!verifyResult || !verifyResult.exists) {
      alert(`⚠️ Tài khoản "${currentUser.email}" không tồn tại trong cơ sở dữ liệu! Vui lòng đăng ký tài khoản mới hoặc đăng nhập tài khoản hợp lệ.`);
      logout();
      openLogin();
      return;
    }

    if (!validate()) {
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    const orderId = 'NA-' + Math.floor(100000 + Math.random() * 900000);
    const orderData = {
      orderId,
      customer: formData,
      items: cartItems,
      subtotal,
      discountAmount,
      shippingFee,
      finalTotal,
      paymentMethod,
      orderDate: new Date().toLocaleString('vi-VN'),
      accountEmail: currentUser.email
    };

    setOrderSuccess(orderData);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // TRANG CẢM ƠN SAU KHI ĐẶT HÀNG THÀNH CÔNG: Bo góc tròn mềm mại rounded-3xl
  if (orderSuccess) {
    return (
      <div className="bg-[#FAF8F5] min-h-screen py-16 px-4">
        <div className="max-w-2xl mx-auto bg-white border border-neutral-200/80 p-8 sm:p-12 rounded-3xl shadow-xl animate-fade-in text-center">
          <div className="w-16 h-16 bg-emerald-100/80 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={36} />
          </div>
          
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-400">
            ĐẶT HÀNG THÀNH CÔNG
          </span>
          <h2 className="font-serif text-3xl font-medium text-neutral-900 mt-1">
            CẢM ƠN QUÝ KHÁCH ĐÃ TIN CHỌN NOIR
          </h2>

          <div className="my-6 p-5 bg-[#FAF9F7] border border-neutral-200/70 rounded-2xl text-left text-xs space-y-2.5">
            <div className="flex justify-between border-b border-neutral-200 pb-2">
              <span className="text-neutral-500">Mã đơn hàng:</span>
              <strong className="text-black text-sm">{orderSuccess.orderId}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Người nhận:</span>
              <span className="font-medium text-black">{orderSuccess.customer.fullName} ({orderSuccess.customer.phone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Địa chỉ giao:</span>
              <span className="font-medium text-black text-right max-w-xs">{orderSuccess.customer.address}, {orderSuccess.customer.ward}, {orderSuccess.customer.district}, {orderSuccess.customer.province}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Phương thức:</span>
              <span className="font-medium text-black">
                {orderSuccess.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản QR'}
              </span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-sm text-black">
              <span>Tổng thanh toán:</span>
              <span>{formatCurrency(orderSuccess.finalTotal)}</span>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/80 border border-amber-200/70 rounded-xl text-amber-800 text-xs mb-6 text-left leading-relaxed">
            ℹ️ Chúng tôi sẽ sớm liên hệ xác nhận đơn hàng qua cuộc gọi hoặc tin nhắn SMS trước khi điều phối giao hàng.
          </div>

          <button
            onClick={() => {
              setOrderSuccess(null);
              onBackToShopping();
            }}
            className="px-8 py-3.5 bg-black text-white hover:bg-neutral-800 rounded-full text-xs font-semibold uppercase tracking-[0.2em] transition-all shadow-md active:scale-95"
          >
            TIẾP TỤC MUA SẮM
          </button>
        </div>
      </div>
    );
  }

  // TRANG THANH TOÁN 2 CỘT CHÍNH
  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* BREADCRUMB */}
        <div className="flex items-center space-x-2 text-xs text-neutral-500 mb-8">
          <button 
            onClick={onBackToShopping}
            className="hover:text-black transition-colors flex items-center space-x-1"
          >
            <ArrowLeft size={13} />
            <span>Tiếp tục mua hàng</span>
          </button>
          <ChevronRight size={12} className="text-neutral-400" />
          <span className="text-neutral-400">Giỏ hàng</span>
          <ChevronRight size={12} className="text-neutral-400" />
          <span className="text-black font-semibold">Thanh toán đơn hàng</span>
        </div>

        <form onSubmit={handleSubmitOrder}>
          {/* BANNER THÔNG BÁO XÁC THỰC TÀI KHOẢN DATABASE */}
          <div className="mb-6">
            {!currentUser ? (
              <div className="bg-amber-50 border-2 border-amber-300/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
                <div className="flex items-start space-x-3.5">
                  <div className="p-2.5 bg-amber-200/80 text-amber-900 rounded-xl mt-0.5">
                    <Lock size={20} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-950">
                      Bắt buộc đăng nhập để thanh toán
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      Để bảo vệ đơn hàng và tích điểm thành viên, quý khách cần đăng nhập tài khoản có trong hệ thống database trước khi thanh toán.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openLogin}
                  className="shrink-0 px-6 py-2.5 bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center space-x-2"
                >
                  <User size={14} />
                  <span>Đăng nhập / Đăng ký</span>
                </button>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between shadow-2xs animate-fade-in">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="text-xs text-emerald-900">
                    <p className="font-bold">
                      Đang thanh toán bằng tài khoản: <span className="font-extrabold text-emerald-950">{currentUser.name}</span> ({currentUser.email})
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      ✓ Đã xác thực tài khoản tồn tại trong cơ sở dữ liệu hệ thống
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* CỘT TRÁI (7 cột): THÔNG TIN GIAO HÀNG & PHƯƠNG THỨC THANH TOÁN */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Form thông tin giao hàng: Bo góc rounded-2xl */}
              <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#111111] mb-6 pb-3 border-b border-neutral-100 flex items-center justify-between">
                  <span>THÔNG TIN GIAO HÀNG</span>
                  <span className="text-[11px] text-neutral-400 font-normal">Các trường * là bắt buộc</span>
                </h2>

                <div className="space-y-4">
                  {/* Họ tên */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn An"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className={`w-full text-xs p-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all ${
                        errors.fullName ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    />
                    {errors.fullName && <p className="text-[11px] text-red-500 mt-1">{errors.fullName}</p>}
                  </div>

                  {/* SĐT & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                        Số điện thoại *
                      </label>
                      <input
                        type="tel"
                        placeholder="0912345678"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className={`w-full text-xs p-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all ${
                          errors.phone ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      />
                      {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                        Email (nhận hóa đơn)
                      </label>
                      <input
                        type="email"
                        placeholder="email@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full text-xs p-3.5 border border-neutral-200 hover:border-neutral-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all"
                      />
                    </div>
                  </div>

                  {/* Tỉnh / Thành phố */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                      Tỉnh / Thành phố *
                    </label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full text-xs p-3.5 border border-neutral-200 hover:border-neutral-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all bg-white cursor-pointer"
                    >
                      {VIETNAM_PROVINCES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* Quận/Huyện & Phường/Xã */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                        Quận / Huyện *
                      </label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Quận Cầu Giấy"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        className={`w-full text-xs p-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all ${
                          errors.district ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      />
                      {errors.district && <p className="text-[11px] text-red-500 mt-1">{errors.district}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                        Phường / Xã *
                      </label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Phường Dịch Vọng Hậu"
                        value={formData.ward}
                        onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                        className={`w-full text-xs p-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all ${
                          errors.ward ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      />
                      {errors.ward && <p className="text-[11px] text-red-500 mt-1">{errors.ward}</p>}
                    </div>
                  </div>

                  {/* Địa chỉ chi tiết */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                      Địa chỉ cụ thể (Số nhà, tên ngõ/tòa nhà, đường) *
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Số 25 ngõ 68 đường Cầu Giấy"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className={`w-full text-xs p-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all ${
                        errors.address ? 'border-red-400 bg-red-50/40' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    />
                    {errors.address && <p className="text-[11px] text-red-500 mt-1">{errors.address}</p>}
                  </div>

                  {/* Ghi chú */}
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 uppercase mb-1">
                      Ghi chú đơn hàng (Thời gian giao, chỉ dẫn đặc biệt)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ghi chú thêm cho shipper..."
                      value={formData.note}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      className="w-full text-xs p-3.5 border border-neutral-200 hover:border-neutral-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 transition-all"
                    />
                  </div>

                </div>
              </div>

              {/* PHƯƠNG THỨC THANH TOÁN */}
              <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#111111] mb-4 pb-3 border-b border-neutral-100">
                  PHƯƠNG THỨC THANH TOÁN
                </h2>

                <div className="space-y-3">
                  {/* COD */}
                  <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === 'cod' ? 'border-black bg-neutral-50/80 ring-2 ring-black/10' : 'border-neutral-200 hover:border-neutral-300'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-0.5 text-black focus:ring-black"
                    />
                    <div className="ml-3 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-black uppercase">
                          Thanh toán khi nhận hàng (COD)
                        </span>
                        <Truck size={16} className="text-neutral-500" />
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-1 font-light">
                        Quý khách kiểm tra hàng trước khi thanh toán tiền mặt trực tiếp cho nhân viên giao hàng.
                      </p>
                    </div>
                  </label>

                  {/* Banking QR */}
                  <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === 'banking' ? 'border-black bg-neutral-50/80 ring-2 ring-black/10' : 'border-neutral-200 hover:border-neutral-300'
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="banking"
                      checked={paymentMethod === 'banking'}
                      onChange={() => setPaymentMethod('banking')}
                      className="mt-0.5 text-black focus:ring-black"
                    />
                    <div className="ml-3 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-black uppercase">
                          Chuyển khoản VietQR Siêu Nhanh 24/7
                        </span>
                        <CreditCard size={16} className="text-neutral-500" />
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-1 font-light">
                        Tự động quét mã QR chuyển khoản không cần nhập số tài khoản, xác nhận ngay.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

            </div>

            {/* CỘT PHẢI (5 cột): TÓM TẮT ĐƠN HÀNG, MÃ GIẢM GIÁ & NÚT HOÀN TẤT */}
            <div className="lg:col-span-5 bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
              
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111]">
                  ĐƠN HÀNG CỦA BẠN ({cartItems.length} SẢN PHẨM)
                </h3>
              </div>

              {/* Danh sách sản phẩm trong đơn */}
              <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 pr-1">
                {cartItems.map((item) => (
                  <div key={item.cartKey} className="py-3 flex items-center space-x-3">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80'}
                      alt={item.name}
                      className="w-14 h-16 object-cover rounded-lg bg-neutral-100 flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-neutral-900 truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-neutral-500">
                        {item.color} / Size {item.size}
                      </p>
                      
                      {/* Bộ nút +/- số lượng */}
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            disabled={item.quantity <= 1}
                            className="p-1 text-neutral-600 hover:bg-neutral-200/60 disabled:opacity-30"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-2 text-xs font-medium text-black">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, 1)}
                            className="p-1 text-neutral-600 hover:bg-neutral-200/60"
                          >
                            <Plus size={10} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          className="text-neutral-400 hover:text-red-600 p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-neutral-950">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ô NHẬP MÃ GIẢM GIÁ */}
              <div className="border-t border-neutral-100 pt-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Mã voucher (Thử: NOIR10)"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    className="flex-1 bg-[#FAF9F6] text-xs p-3 border border-neutral-200 rounded-xl uppercase focus:outline-none focus:ring-2 focus:ring-neutral-200"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="px-5 py-3 bg-black text-white hover:bg-neutral-800 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shadow-sm active:scale-95"
                  >
                    Sử dụng
                  </button>
                </div>
                {voucherMessage && (
                  <p className={`text-[11px] mt-1.5 ${
                    voucherMessage.type === 'success' ? 'text-emerald-600 font-semibold' : 'text-red-500'
                  }`}>
                    {voucherMessage.text}
                  </p>
                )}
              </div>

              {/* TÍNH TOÁN TIỀN CHI TIẾT */}
              <div className="border-t border-neutral-100 pt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Tạm tính tiền hàng:</span>
                  <span className="font-semibold text-black">{formatCurrency(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Mã giảm giá ưu đãi:</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-neutral-600">
                  <span>Phí vận chuyển toàn quốc:</span>
                  <span className="font-semibold text-black">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700 font-bold uppercase">Miễn phí</span>
                    ) : (
                      formatCurrency(shippingFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between border-t border-neutral-200 pt-3 text-sm font-bold text-black">
                  <span>TỔNG CỘNG:</span>
                  <span className="text-base font-bold text-neutral-950">{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              {/* KHUNG GHI CHÚ */}
              <div className="p-3.5 bg-neutral-50 border border-neutral-200/70 rounded-xl text-[11px] text-neutral-600 leading-relaxed">
                📢 <strong>Lưu ý:</strong> Chúng tôi sẽ xác nhận đơn hàng bằng tin nhắn SMS hoặc gọi điện trước khi xuất kho.
              </div>

              {/* NÚT ĐEN "HOÀN TẤT ĐƠN HÀNG": Bắt buộc đăng nhập */}
              <button
                type="submit"
                disabled={isVerifyingAccount}
                className="w-full py-4 bg-black hover:bg-neutral-800 disabled:bg-neutral-400 active:scale-[0.99] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                {isVerifyingAccount ? (
                  <span>ĐANG KIỂM TRA DATABASE...</span>
                ) : !currentUser ? (
                  <>
                    <Lock size={14} />
                    <span>ĐĂNG NHẬP ĐỂ HOÀN TẤT THANH TOÁN</span>
                  </>
                ) : (
                  <span>HOÀN TẤT ĐƠN HÀNG</span>
                )}
              </button>

              <div className="flex items-center justify-center space-x-2 text-[11px] text-neutral-400">
                <ShieldCheck size={14} />
                <span>Bảo mật giao dịch mã hóa 256-bit SSL</span>
              </div>

            </div>

          </div>
        </form>

      </div>
    </div>
  );
}
