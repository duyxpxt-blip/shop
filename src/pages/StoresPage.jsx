import React from 'react';
import { MapPin, Phone, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { STORES } from '../data/categories';

export default function StoresPage({ onNavigate }) {
  return (
    <div className="bg-white min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Tiêu đề trang */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
            KHÔNG GIAN TRẢI NGHIỆM
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-900 mt-1 uppercase">
            HỆ THỐNG CỬA HÀNG NOIR ATELIER
          </h1>
          <p className="text-xs text-neutral-500 mt-2">
            Hệ sinh thái gallery sang trọng sẵn sàng phục vụ và tư vấn may mặc cho quý khách
          </p>
        </div>

        {/* Danh sách showroom */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {STORES.map((store) => (
            <div 
              key={store.id}
              className="p-6 sm:p-8 bg-[#FAFAFA] border border-neutral-200 hover:border-black transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#E11D48]">
                    FLAGSHIP GALLERY
                  </span>
                  <h3 className="text-base font-bold text-neutral-900 mt-1">
                    {store.name}
                  </h3>
                </div>
                <div className="p-2 bg-black text-white">
                  <MapPin size={16} />
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-xs text-neutral-600 border-t border-neutral-200 pt-4">
                <div className="flex items-start space-x-2">
                  <MapPin size={14} className="text-neutral-400 mt-0.5 flex-shrink-0" />
                  <span><strong>Địa chỉ:</strong> {store.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone size={14} className="text-neutral-400 flex-shrink-0" />
                  <span><strong>Hotline:</strong> {store.phone}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock size={14} className="text-neutral-400 flex-shrink-0" />
                  <span><strong>Giờ mở cửa:</strong> {store.hours}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Đang mở cửa đón khách</span>
                </span>
                <a 
                  href={`https://maps.google.com/?q=${encodeURIComponent(store.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-black hover:underline flex items-center space-x-1"
                >
                  <span>Chỉ đường</span>
                  <ArrowRight size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Khối dịch vụ tại cửa hàng */}
        <div className="p-8 bg-[#111111] text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="space-y-2">
              <h4 className="font-serif text-lg font-medium">Fitting Suite Riêng Tư</h4>
              <p className="text-xs text-neutral-400">Phòng thử đồ VIP với ánh sáng cân bằng màu sắc chuẩn xác</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-lg font-medium">Cắt Gấu & Sửa Nhanh</h4>
              <p className="text-xs text-neutral-400">Hỗ trợ lên gấu quần tây, sửa phom miễn phí trong 30 phút</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-lg font-medium">Thưởng Thức Trà & Cà Phê</h4>
              <p className="text-xs text-neutral-400">Đặc quyền tiếp đón thư thái dành riêng cho khách hàng NOIR</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
