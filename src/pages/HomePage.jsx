import React, { useMemo } from 'react';
import HeroSlider from '../components/home/HeroSlider';
import CategorySection from '../components/home/CategorySection';
import NewsSection from '../components/home/NewsSection';
import StorePromoSection from '../components/home/StorePromoSection';
import { CATEGORIES } from '../data/categories';

export default function HomePage({ 
  products, 
  onQuickView, 
  onViewDetail, 
  onNavigate 
}) {
  // Lấy 3 nhóm sản phẩm chính
  const summerCategory = useMemo(() => CATEGORIES.find(c => c.slug === 'ao-xuan-he'), []);
  const pantsCategory = useMemo(() => CATEGORIES.find(c => c.slug === 'quan'), []);
  const accessoriesCategory = useMemo(() => CATEGORIES.find(c => c.slug === 'phu-kien'), []);

  const summerProducts = useMemo(() => products.filter(p => p.category === 'ao-xuan-he'), [products]);
  const pantsProducts = useMemo(() => products.filter(p => p.category === 'quan'), [products]);
  const accessoriesProducts = useMemo(() => products.filter(p => p.category === 'phu-kien'), [products]);

  return (
    <div className="bg-white">
      {/* 1. HERO SLIDER */}
      <HeroSlider onNavigate={onNavigate} />

      {/* 2. KHỐI ÁO XUÂN HÈ */}
      {summerCategory && (
        <CategorySection
          category={summerCategory}
          products={summerProducts}
          onQuickView={onQuickView}
          onViewDetail={onViewDetail}
          onNavigate={onNavigate}
        />
      )}

      {/* 3. KHỐI QUẦN */}
      {pantsCategory && (
        <CategorySection
          category={pantsCategory}
          products={pantsProducts}
          onQuickView={onQuickView}
          onViewDetail={onViewDetail}
          onNavigate={onNavigate}
        />
      )}

      {/* 4. KHỐI PHỤ KIỆN */}
      {accessoriesCategory && (
        <CategorySection
          category={accessoriesCategory}
          products={accessoriesProducts}
          onQuickView={onQuickView}
          onViewDetail={onViewDetail}
          onNavigate={onNavigate}
        />
      )}

      {/* 5. KHỐI ẢNH CỬA HÀNG & CAM KẾT */}
      <StorePromoSection onNavigate={onNavigate} />

      {/* 6. KHỐI TIN TỨC & CHÍNH SÁCH */}
      <NewsSection onNavigate={onNavigate} />
    </div>
  );
}
