import React from 'react';
import { MapPin, Sparkles, Shield, RefreshCw } from 'lucide-react';

export default function StorePromoSection({ onNavigate }) {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* BANNER KHUYẾN MÃI / CAM KẾT ĐẶC QUYỀN: Bo góc mềm mại rounded-2xl */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 bg-[#FAF9F6] border border-neutral-200/70 rounded-2xl flex items-start space-x-4 shadow-2xs hover:shadow-md transition-shadow">
            <div className="p-3 bg-black text-white rounded-xl shadow-xs">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                CHẤT LIỆU CAO CẤP
              </h4>
              <p className="text-xs text-neutral-500 mt-1 font-light leading-relaxed">
                Pima Cotton, French Linen & Mercerized Cotton chuẩn xuất khẩu châu Âu.
              </p>
            </div>
          </div>

          <div className="p-6 bg-[#FAF9F6] border border-neutral-200/70 rounded-2xl flex items-start space-x-4 shadow-2xs hover:shadow-md transition-shadow">
            <div className="p-3 bg-black text-white rounded-xl shadow-xs">
              <RefreshCw size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                ĐỔI TRẢ 15 NGÀY TẬN NƠI
              </h4>
              <p className="text-xs text-neutral-500 mt-1 font-light leading-relaxed">
                Thử đồ thoải mái tại nhà, hỗ trợ đổi size miễn phí toàn quốc.
              </p>
            </div>
          </div>

          <div className="p-6 bg-[#FAF9F6] border border-neutral-200/70 rounded-2xl flex items-start space-x-4 shadow-2xs hover:shadow-md transition-shadow">
            <div className="p-3 bg-black text-white rounded-xl shadow-xs">
              <Shield size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                ĐỒNG KIỂM KHI NHẬN HÀNG
              </h4>
              <p className="text-xs text-neutral-500 mt-1 font-light leading-relaxed">
                Kiểm tra sản phẩm ưng ý trước khi thanh toán COD an tâm tuyệt đối.
              </p>
            </div>
          </div>
        </div>

        {/* KHỐI ẢNH CỬA HÀNG VÀ SỰ KIỆN: Bo tròn 3xl sang trọng */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#141414] text-white p-8 sm:p-12 lg:p-14 rounded-3xl overflow-hidden relative shadow-2xl">
          
          <div className="lg:col-span-6 space-y-5 z-10">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-400">
              TRẢI NGHIỆM TRỰC TIẾP
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide">
              KHÔNG GIAN ATELIER GALLERY
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
              Mỗi cửa hàng NOIR ATELIER được thiết kế như một không gian nghệ thuật đương đại tối giản. Nơi bạn được thưởng trà, thưởng thức hương thơm gỗ tuyết tùng và nhận tư vấn may đo theo phong cách cá nhân từ đội ngũ Stylist chuyên nghiệp.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigate('he-thong-cua-hang')}
                className="px-7 py-3.5 bg-white text-neutral-900 hover:bg-neutral-100 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-md hover:shadow-xl active:scale-95 flex items-center justify-center space-x-2"
              >
                <MapPin size={14} />
                <span>Xem danh sách 12 cửa hàng</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 z-10">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-800 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80"
                alt="Không gian cửa hàng 1"
                width="600"
                height="750"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-800 translate-y-4 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=600&q=80"
                alt="Không gian cửa hàng 2"
                width="600"
                height="750"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
