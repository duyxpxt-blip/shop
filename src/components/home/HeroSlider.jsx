import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    title: 'THE MINIMALIST GENTLEMAN',
    subtitle: 'BỘ SƯU TẬP XUÂN HÈ 2026',
    description: 'Tinh giản mọi chi tiết thừa, tôn vinh phom dáng chuẩn mực và chất liệu tự nhiên thượng hạng.',
    image: 'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=1920&q=85',
    categoryTarget: 'ao-xuan-he',
    ctaText: 'KHÁM PHÁ BST MỚI'
  },
  {
    id: 2,
    title: 'CONTEMPORARY TAILORING',
    subtitle: 'QUẦN TÂY & QUẦN KHAKI CAO CẤP',
    description: 'Thiết kế cạp tăng đơ thông minh kết hợp chất vải dệt chéo đứng phom tạo vẻ ngoài đĩnh đạc.',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1920&q=85',
    categoryTarget: 'quan',
    ctaText: 'XEM DÒNG QUẦN ÂU'
  },
  {
    id: 3,
    title: 'THE LEATHER & ESSENTIALS',
    subtitle: 'PHỤ KIỆN DA BÒ THẬT Ý',
    description: 'Túi tote da Nappa, giày Penny Loafer và thắt lưng kim xước khẳng định đẳng cấp quý ông.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1920&q=85',
    categoryTarget: 'phu-kien',
    ctaText: 'CHỌN PHỤ KIỆN'
  }
];

export default function HeroSlider({ onNavigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Tự chuyển slide mỗi 6 giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev === SLIDES.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentSlide(prev => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide(prev => (prev === SLIDES.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative w-full h-[520px] sm:h-[640px] lg:h-[720px] overflow-hidden bg-neutral-950 text-white">
      {/* Slides Container */}
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Ảnh nền có overlay đen mờ tạo độ tương phản cao cho chữ */}
          <img
            src={slide.image}
            alt={slide.title}
            width="1920"
            height="1080"
            loading={idx === 0 ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-cover object-center scale-105 transition-transform duration-10000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />

          {/* Nội dung Banner */}
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-6 sm:px-12 w-full">
              <div className="max-w-xl space-y-4 sm:space-y-6 animate-fade-in">
                
                <span className="inline-block text-[11px] sm:text-xs font-semibold tracking-[0.3em] uppercase text-neutral-300 border-b border-neutral-500/80 pb-1">
                  {slide.subtitle}
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-medium tracking-wide text-white leading-tight">
                  {slide.title}
                </h1>

                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light line-clamp-3">
                  {slide.description}
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => onNavigate(slide.categoryTarget)}
                    className="group px-8 py-3.5 bg-white text-neutral-900 hover:bg-neutral-100 rounded-full text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300 shadow-xl hover:shadow-2xl active:scale-95 flex items-center space-x-2.5"
                  >
                    <span>{slide.ctaText}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Nút điều hướng Trái / Phải: Bo tròn mềm mại rounded-full */}
      <button
        onClick={prevSlide}
        aria-label="Slide trước"
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-black/35 hover:bg-white hover:text-black text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 border border-white/20 hover:scale-105"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Slide tiếp theo"
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-black/35 hover:bg-white hover:text-black text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 border border-white/20 hover:scale-105"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Tới slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
