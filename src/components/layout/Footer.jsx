import React, { useState } from 'react';
import { Phone, Mail, Clock, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-white border-t border-[#EAEAEA] text-neutral-800 pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* 4 CỘT CHÍNH */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-16 border-b border-[#F0F0F0]">
          
          {/* CỘT 1: TỔNG ĐÀI, EMAIL & MẠNG XÃ HỘI */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#111111]">
              GỌI MUA HÀNG & GÓP Ý
            </h4>
            
            <div className="space-y-2 text-xs text-neutral-600">
              <div className="flex items-start space-x-2.5">
                <Phone size={14} className="text-black flex-shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold text-black">Gọi mua hàng: 1900 8866</span>
                  <span className="text-[11px] text-neutral-400">08:30 - 22:00 (Tất cả các ngày)</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5">
                <Clock size={14} className="text-black flex-shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold text-black">Góp ý, khiếu nại: 0988 123 456</span>
                  <span className="text-[11px] text-neutral-400">08:30 - 18:00 (Thứ 2 - Thứ 7)</span>
                </div>
              </div>
            </div>

            {/* Form đăng ký nhận tin */}
            <div className="pt-2">
              <p className="text-xs font-medium text-neutral-700 mb-2">
                Đăng ký nhận đặc quyền & BST mới:
              </p>
              <form onSubmit={handleSubscribe} className="relative">
                <input
                  type="email"
                  placeholder="Nhập email của bạn..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs text-black border border-[#E0E0E0] px-3.5 py-2.5 pr-10 rounded-none focus:outline-none focus:border-black transition-colors"
                  required
                />
                <button
                  type="submit"
                  aria-label="Đăng ký nhận tin"
                  className="absolute right-0 top-0 bottom-0 px-3 bg-black text-white hover:bg-neutral-800 transition-colors flex items-center justify-center"
                >
                  <ArrowRight size={14} />
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-emerald-600 mt-1 flex items-center space-x-1">
                  <CheckCircle2 size={12} />
                  <span>Cảm ơn quý khách đã đăng ký thành công!</span>
                </p>
              )}
            </div>

            {/* Mạng xã hội */}
            <div className="pt-1 flex items-center space-x-3 text-neutral-700">
              <a href="#facebook" className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-xs font-semibold hover:bg-black hover:text-white transition-all">FB</a>
              <a href="#instagram" className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-xs font-semibold hover:bg-black hover:text-white transition-all">IG</a>
              <a href="#shopee" className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-xs font-semibold hover:bg-black hover:text-white transition-all">SP</a>
              <a href="#tiktok" className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-xs font-semibold hover:bg-black hover:text-white transition-all">TT</a>
            </div>
          </div>

          {/* CỘT 2: HỖ TRỢ KHÁCH HÀNG */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#111111]">
              HỖ TRỢ KHÁCH HÀNG
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-600">
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Chính sách bảo mật thông tin
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Phương thức thanh toán & bảo vệ
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Chính sách kiểm hàng đồng kiểm
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Chính sách vận chuyển hỏa tốc
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Chính sách đổi hàng trong 15 ngày
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline transition-colors">
                  Hướng dẫn chọn size & bảo quản
                </button>
              </li>
            </ul>
          </div>

          {/* CỘT 3: VỀ CHÚNG TÔI & BỘ CÔNG THƯƠNG */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#111111]">
              VỀ CHÚNG TÔI
            </h4>
            <div className="space-y-2 text-xs text-neutral-600 leading-relaxed">
              <p className="font-semibold text-black">
                CÔNG TY TNHH THỜI TRANG NOIR ATELIER
              </p>
              <p>
                Giấy chứng nhận ĐKKD số: 0108999888 do Sở Kế hoạch và Đầu tư TP. Hà Nội cấp lần đầu ngày 12/03/2026.
              </p>
              <p>
                Địa chỉ: Tầng 6, Toà nhà NOIR Tower, 48 Tràng Tiền, Quận Hoàn Kiếm, TP. Hà Nội.
              </p>
              <p>Email: contact@noiratelier.vn</p>

              {/* Huy hiệu Đã thông báo Bộ Công Thương */}
              <div className="pt-2 flex items-center space-x-2">
                <div className="flex items-center space-x-1.5 px-3 py-1.5 border border-blue-600/30 bg-blue-50/50 rounded text-blue-900">
                  <ShieldCheck size={18} className="text-blue-700" />
                  <div className="text-[10px] leading-tight">
                    <span className="block font-bold uppercase tracking-wider text-blue-800">ĐÃ THÔNG BÁO</span>
                    <span className="text-[9px] text-blue-600">BỘ CÔNG THƯƠNG</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CỘT 4: THÔNG TIN & FANPAGE FACEBOOK PLACEHOLDER */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#111111]">
              KẾT NỐI VỚI NOIR
            </h4>
            
            <ul className="space-y-2 text-xs text-neutral-600">
              <li>
                <button onClick={() => onNavigate('he-thong-cua-hang')} className="font-semibold text-black hover:underline">
                  → Hệ thống 12 cửa hàng trên toàn quốc
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('thong-tin')} className="hover:text-black hover:underline">
                  Tuyển dụng nhân tài & cơ hội hợp tác
                </button>
              </li>
            </ul>

            {/* Fanpage Facebook mockup */}
            <div className="border border-[#E5E5E5] bg-[#F9F9F9] p-3 text-xs">
              <div className="flex items-center space-x-2.5 mb-2.5">
                <div className="w-10 h-10 bg-black text-white flex items-center justify-center font-serif text-sm font-bold">
                  NA
                </div>
                <div>
                  <h5 className="font-bold text-neutral-900 leading-tight">NOIR ATELIER Menswear</h5>
                  <p className="text-[10px] text-neutral-500">186.000 người theo dõi</p>
                </div>
              </div>
              <div className="bg-white p-2 border border-neutral-200 text-[11px] text-neutral-600 mb-2">
                "Khám phá chuẩn mực thời trang nam đương đại cùng BST Xuân Hè 2026."
              </div>
              <a 
                href="#facebook-fanpage" 
                className="block text-center w-full py-1.5 bg-[#1877F2] text-white font-semibold text-[11px] hover:bg-blue-700 transition-colors"
              >
                Thích Trang
              </a>
            </div>

          </div>

        </div>

        {/* COPYRIGHT BOTTOM BAR */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-400 space-y-2 sm:space-y-0">
          <p>© 2026 NOIR ATELIER. Bản quyền thuộc về thương hiệu NOIR ATELIER. Thiết kế phong cách tối giản sang trọng.</p>
          <div className="flex items-center space-x-4">
            <span>Bảo mật</span>
            <span>Điều khoản dịch vụ</span>
            <span>Sitemap</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
