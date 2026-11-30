import React from 'react';
import { NEWS_ARTICLES } from '../../data/categories';
import { ArrowRight } from 'lucide-react';

export default function NewsSection({ onNavigate }) {
  return (
    <section className="py-16 sm:py-20 bg-[#FAF9F6] border-b border-neutral-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Tiêu đề phần tin tức */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-bold tracking-[0.28em] text-neutral-400 uppercase">
            CÂU CHUYỆN & CHÍNH SÁCH
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-neutral-900 uppercase mt-1">
            THÔNG TIN NOIR ATELIER
          </h2>
          <div className="w-10 h-[2px] bg-neutral-900/30 rounded-full mx-auto mt-3"></div>
        </div>

        {/* Lưới 3 hoặc 6 thẻ tin tức với bo góc mềm mại rounded-2xl */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {NEWS_ARTICLES.map((article) => (
            <div 
              key={article.id}
              className="bg-white border border-neutral-200/70 rounded-2xl overflow-hidden group flex flex-col justify-between hover:shadow-xl hover:shadow-neutral-900/5 transition-all duration-300"
            >
              {/* Ảnh bài viết */}
              <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                <img
                  src={article.image}
                  alt={article.title}
                  width="600"
                  height="375"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                />
                <span className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-xs text-white text-[10px] px-2.5 py-0.5 rounded-full font-medium">
                  {article.date}
                </span>
              </div>

              {/* Nội dung tóm tắt */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 group-hover:text-black transition-colors line-clamp-1 mb-2">
                    {article.title}
                  </h3>
                  <p className="text-xs text-neutral-500 line-clamp-3 leading-relaxed font-light">
                    {article.summary}
                  </p>
                </div>

                {/* LINK "Xem thêm" MÀU ĐỎ */}
                <div className="pt-4 mt-3 border-t border-neutral-100">
                  <button
                    onClick={() => {
                      if (article.id === 'he-thong-cua-hang') {
                        onNavigate('he-thong-cua-hang');
                      } else {
                        onNavigate('thong-tin');
                      }
                    }}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#E11D48] hover:text-red-700 transition-colors uppercase tracking-wider group-hover:translate-x-0.5"
                  >
                    <span>Xem thêm</span>
                    <ArrowRight size={13} className="text-[#E11D48]" />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
