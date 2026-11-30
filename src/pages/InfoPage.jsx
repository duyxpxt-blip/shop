import React, { useState } from 'react';
import { NEWS_ARTICLES } from '../data/categories';
import { ShieldCheck, Truck, RotateCcw, HelpCircle, Eye, FileText } from 'lucide-react';

export default function InfoPage({ defaultTab = 'tam-nhin-su-menh', onNavigate }) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const tabs = [
    { id: 'tam-nhin-su-menh', label: 'Tầm nhìn & Sứ mệnh', icon: Eye },
    { id: 'chinh-sach-bao-mat', label: 'Chính sách bảo mật', icon: ShieldCheck },
    { id: 'huong-dan-mua-hang', label: 'Hướng dẫn mua hàng', icon: HelpCircle },
    { id: 'chinh-sach-doi-hang', label: 'Chính sách đổi hàng', icon: RotateCcw },
    { id: 'chinh-sach-van-chuyen', label: 'Chính sách vận chuyển', icon: Truck },
  ];

  return (
    <div className="bg-white min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
            TRUNG TÂM TRỢ GIÚP & CHÍNH SÁCH
          </span>
          <h1 className="font-serif text-3xl font-medium tracking-wide text-neutral-900 uppercase mt-1">
            THÔNG TIN THƯƠNG HIỆU NOIR ATELIER
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* MENU BÊN TRÁI */}
          <div className="md:col-span-4 bg-[#FAFAFA] border border-neutral-200 p-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-left transition-colors ${
                    isActive ? 'bg-black text-white' : 'text-neutral-700 hover:bg-neutral-200/60'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* NỘI DUNG BÊN PHẢI */}
          <div className="md:col-span-8 bg-white border border-neutral-200 p-6 sm:p-10 space-y-6 text-neutral-700 text-xs sm:text-sm leading-relaxed">
            
            {activeTab === 'tam-nhin-su-menh' && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-serif text-2xl font-semibold text-black uppercase">
                  Tầm Nhìn & Sứ Mệnh Đương Đại
                </h2>
                <p>
                  Được khai sinh từ tinh thần tối giản đương đại (Contemporary Minimalism), <strong>NOIR ATELIER</strong> theo đuổi chuẩn mực may mặc thanh lịch dành riêng cho quý ông Á Đông. Chúng tôi tin rằng thời trang thực thụ không đến từ sự phô trương logo hào nhoáng, mà toát ra từ đường kim mũi chỉ chuẩn mực, chất liệu vải thượng hạng và phom dáng tôn vinh phong thái tự tin.
                </p>
                <div className="aspect-[16/9] overflow-hidden bg-neutral-100 my-4">
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                    alt="Atelier"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-bold text-black uppercase text-xs pt-2">Ba Trụ Cột Cốt Lõi:</h3>
                <ul className="list-disc pl-5 space-y-2 text-xs">
                  <li><strong>Chất liệu tự nhiên cao cấp:</strong> 100% Pima Cotton tơ tằm, French Linen nhập khẩu Pháp, Cotton Mercerized bóng mượt.</li>
                  <li><strong>Phom dáng may đo tinh chỉnh:</strong> Thiết kế riêng phù hợp nhân trắc học đàn ông Việt Nam.</li>
                  <li><strong>Bền vững theo thời gian:</strong> Trang phục không bị lỗi thời theo mùa (Timeless Wardrobe).</li>
                </ul>
              </div>
            )}

            {activeTab === 'chinh-sach-bao-mat' && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-serif text-2xl font-semibold text-black uppercase">
                  Chính Sách Bảo Mật Thông Tin Khách Hàng
                </h2>
                <p>
                  NOIR ATELIER cam kết bảo mật tuyệt đối thông tin cá nhân của quý khách hàng theo các tiêu chuẩn an toàn dữ liệu khắt khe nhất.
                </p>
                <div className="space-y-3 text-xs">
                  <p><strong>1. Mục đích thu thập:</strong> Xử lý đơn hàng, điều phối giao vận, thông báo tình trạng kiện hàng và gửi đặc quyền tích điểm hội viên.</p>
                  <p><strong>2. Phạm vi sử dụng:</strong> Thông tin chỉ được sử dụng nội bộ và cung cấp cho đối tác vận chuyển hỏa tốc uy tín.</p>
                  <p><strong>3. Cam kết không tiết lộ:</strong> Tuyệt đối không bán, chia sẻ hoặc thương mại hóa dữ liệu khách hàng cho bên thứ ba dưới bất kỳ hình thức nào.</p>
                </div>
              </div>
            )}

            {activeTab === 'huong-dan-mua-hang' && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-serif text-2xl font-semibold text-black uppercase">
                  Hướng Dẫn Đặt Hàng Trực Tuyến
                </h2>
                <ol className="list-decimal pl-5 space-y-3 text-xs">
                  <li><strong>Bước 1 - Khám phá sản phẩm:</strong> Quý khách lựa chọn danh mục Áo xuân hè, Quần hoặc Phụ kiện, nhấn nút "Mua nhanh" để xem nhanh thông tin hoặc chọn xem chi tiết.</li>
                  <li><strong>Bước 2 - Chọn màu sắc & kích cỡ:</strong> Chọn màu sắc và size phù hợp, sau đó nhấn "SỞ HỮU NGAY" để đưa vào giỏ hàng.</li>
                  <li><strong>Bước 3 - Tiến hành đặt hàng:</strong> Kiểm tra giỏ hàng trượt từ bên phải, nhấn "Tiến hành đặt hàng", điền thông tin người nhận và chọn hình thức thanh toán COD hoặc Chuyển khoản QR.</li>
                  <li><strong>Bước 4 - Xác nhận:</strong> Nhân viên CSKH NOIR ATELIER sẽ liên hệ xác nhận đơn trước khi đóng gói gửi đi.</li>
                </ol>
              </div>
            )}

            {activeTab === 'chinh-sach-doi-hang' && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-serif text-2xl font-semibold text-black uppercase">
                  Chính Sách Đổi Hàng Trong 15 Ngày
                </h2>
                <p>
                  Nhằm mang đến trải nghiệm mua sắm an tâm tuyệt đối, NOIR ATELIER hỗ trợ chính sách đổi hàng tận nơi thuận tiện:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-xs">
                  <li>Thời gian áp dụng: Trong vòng 15 ngày kể từ ngày quý khách nhận được bưu kiện.</li>
                  <li>Điều kiện đổi: Sản phẩm còn nguyên tem mác, chưa qua giặt ủi và không có mùi lạ.</li>
                  <li>Đổi tận nhà: Shipper sẽ mang sản phẩm mới tới và nhận lại sản phẩm đổi của quý khách, không cần quý khách phải mang ra bưu cục.</li>
                </ul>
              </div>
            )}

            {activeTab === 'chinh-sach-van-chuyen' && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-serif text-2xl font-semibold text-black uppercase">
                  Chính Sách Vận Chuyển Hỏa Tốc
                </h2>
                <div className="space-y-3 text-xs">
                  <p><strong>1. Miễn phí vận chuyển:</strong> Toàn quốc cho mọi đơn hàng có giá trị từ <strong>500.000₫</strong> trở lên.</p>
                  <p><strong>2. Giao hàng hỏa tốc 2H:</strong> Áp dụng tại khu vực nội thành Hà Nội và TP. Hồ Chí Minh khi đặt hàng trước 17:00.</p>
                  <p><strong>3. Giao hàng tiêu chuẩn:</strong> Từ 2 - 3 ngày làm việc đối với các tỉnh thành khác trên toàn lãnh thổ Việt Nam.</p>
                  <p><strong>4. Quyền đồng kiểm:</strong> Quý khách hoàn toàn được quyền mở hộp kiểm tra màu sắc, size trước khi thanh toán cho nhân viên giao hàng.</p>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
