import React, { useState, useMemo } from 'react';
import ProductCard from '../product/ProductCard';
import { ArrowRight } from 'lucide-react';

export default function CategorySection({ 
  category, 
  products, 
  onQuickView, 
  onViewDetail, 
  onNavigate 
}) {
  const [activeSubcategory, setActiveSubcategory] = useState('all');

  // Lọc sản phẩm theo tab con đang chọn với useMemo để tránh tính toán lại
  const filteredProducts = useMemo(() => {
    return activeSubcategory === 'all'
      ? products
      : products.filter(p => p.subcategory === activeSubcategory);
  }, [products, activeSubcategory]);

  // Hiển thị tối đa 8 sản phẩm trên trang chủ (2 hàng x 4 cột)
  const displayProducts = useMemo(() => filteredProducts.slice(0, 8), [filteredProducts]);

  // Đếm trước số lượng cho từng subcategory 1 lần duy nhất
  const subcategoryCounts = useMemo(() => {
    const counts = {};
    for (const p of products) {
      counts[p.subcategory] = (counts[p.subcategory] || 0) + 1;
    }
    return counts;
  }, [products]);

  return (
    <section className="py-14 sm:py-18 border-b border-neutral-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* HEADER KHỐI: Tiêu đề lớn & Tabs con dạng pill mềm mại */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-neutral-200/70 gap-4">
          <div>
            <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-neutral-400 uppercase">
              BỘ SƯU TẬP
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-neutral-900 uppercase mt-0.5">
              {category.name}
            </h2>
          </div>

          {/* TAB CON NẰM NGANG DẠNG PILL */}
          <div className="flex items-center overflow-x-auto space-x-2 sm:space-x-2.5 pb-2 md:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveSubcategory('all')}
              className={`text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-full whitespace-nowrap transition-all shadow-2xs ${
                activeSubcategory === 'all'
                  ? 'bg-black text-white shadow-md'
                  : 'text-neutral-600 hover:text-black bg-white hover:bg-neutral-100 border border-neutral-200/70'
              }`}
            >
              Tất cả ({products.length})
            </button>

            {category.subcategories.map(sub => {
              const count = subcategoryCounts[sub.id] || 0;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubcategory(sub.id)}
                  className={`text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-full whitespace-nowrap transition-all shadow-2xs ${
                    activeSubcategory === sub.id
                      ? 'bg-black text-white shadow-md'
                      : 'text-neutral-600 hover:text-black bg-white hover:bg-neutral-100 border border-neutral-200/70'
                  }`}
                >
                  {sub.name} {count > 0 && `(${count})`}
                </button>
              );
            })}
          </div>
        </div>

        {/* LƯỚI 4 CỘT SẢN PHẨM */}
        {displayProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {displayProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onViewDetail={onViewDetail}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-neutral-400 text-xs">
            Hiện chưa có mẫu mới trong mục này. Vui lòng quay lại sau!
          </div>
        )}

        {/* Nút Xem tất cả danh mục: Bo tròn mềm mại rounded-full */}
        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate(category.slug, activeSubcategory !== 'all' ? activeSubcategory : null)}
            className="inline-flex items-center space-x-2 px-8 py-3.5 bg-white hover:bg-black hover:text-white text-black border border-neutral-800 text-xs font-semibold uppercase tracking-[0.18em] rounded-full transition-all duration-300 shadow-sm hover:shadow-lg active:scale-95 group"
          >
            <span>XEM TẤT CẢ {category.name}</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
}
