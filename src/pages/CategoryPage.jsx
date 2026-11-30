import React, { useState, useMemo } from 'react';
import ProductCard from '../components/product/ProductCard';
import { CATEGORIES } from '../data/categories';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';

export default function CategoryPage({ 
  categorySlug, 
  subcategorySlug, 
  products, 
  onQuickView, 
  onViewDetail, 
  onNavigate 
}) {
  // State Bộ lọc
  const [selectedSubcategory, setSelectedSubcategory] = useState(subcategorySlug || 'all');
  const [selectedColor, setSelectedColor] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'price-asc' | 'price-desc'
  const [itemsPerPage, setItemsPerPage] = useState(8);

  // Tìm thông tin danh mục cha
  const categoryInfo = CATEGORIES.find(c => c.slug === categorySlug) || {
    id: categorySlug,
    name: 'Sản Phẩm',
    slug: categorySlug,
    subcategories: []
  };

  // Danh mục con hiện tại
  const subcategoryInfo = categoryInfo.subcategories.find(s => s.id === selectedSubcategory);

  // Lấy danh sách sản phẩm thuộc danh mục (và danh mục con nếu được chọn)
  const categoryProducts = useMemo(() => {
    let result = products.filter(p => p.category === categorySlug);
    if (selectedSubcategory !== 'all') {
      result = result.filter(p => p.subcategory === selectedSubcategory);
    }
    return result;
  }, [products, categorySlug, selectedSubcategory]);

  // Tập hợp danh sách màu sắc và size có sẵn trong danh mục này
  const availableColors = useMemo(() => {
    const colorSet = new Set();
    categoryProducts.forEach(p => {
      p.colors?.forEach(c => colorSet.add(c.name));
    });
    return Array.from(colorSet);
  }, [categoryProducts]);

  const availableSizes = useMemo(() => {
    const sizeSet = new Set();
    categoryProducts.forEach(p => {
      p.sizes?.forEach(s => sizeSet.add(s));
    });
    return Array.from(sizeSet);
  }, [categoryProducts]);

  // Áp dụng Lọc và Sắp xếp tức thì không tải lại trang
  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter(p => p.category === categorySlug);

    // Lọc theo subcategory
    if (selectedSubcategory !== 'all') {
      result = result.filter(p => p.subcategory === selectedSubcategory);
    }

    // Lọc theo màu sắc
    if (selectedColor !== 'all') {
      result = result.filter(p => p.colors?.some(c => c.name === selectedColor));
    }

    // Lọc theo kích cỡ
    if (selectedSize !== 'all') {
      result = result.filter(p => p.sizes?.includes(selectedSize));
    }

    // Lọc theo khoảng giá
    if (selectedPriceRange === 'under-300') {
      result = result.filter(p => p.price < 300000);
    } else if (selectedPriceRange === '300-500') {
      result = result.filter(p => p.price >= 300000 && p.price <= 500000);
    } else if (selectedPriceRange === 'above-500') {
      result = result.filter(p => p.price > 500000);
    }

    // Sắp xếp
    if (sortBy === 'newest') {
      result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, categorySlug, selectedSubcategory, selectedColor, selectedSize, selectedPriceRange, sortBy]);

  // Phân trang / Xem thêm
  const displayedProducts = filteredAndSortedProducts.slice(0, itemsPerPage);
  const hasMore = itemsPerPage < filteredAndSortedProducts.length;

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center space-x-2 text-xs text-neutral-500 mb-6">
          <button 
            onClick={() => onNavigate('home')} 
            className="hover:text-black transition-colors"
          >
            Trang chủ
          </button>
          <ChevronRight size={12} className="text-neutral-400" />
          <button
            onClick={() => {
              setSelectedSubcategory('all');
            }}
            className={`hover:text-black transition-colors ${
              selectedSubcategory === 'all' ? 'text-black font-semibold' : ''
            }`}
          >
            {categoryInfo.name}
          </button>
          {subcategoryInfo && (
            <>
              <ChevronRight size={12} className="text-neutral-400" />
              <span className="text-black font-semibold">
                {subcategoryInfo.name}
              </span>
            </>
          )}
        </nav>

        {/* TIÊU ĐỀ TRANG CẤP CHA */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-900 uppercase">
            {subcategoryInfo ? subcategoryInfo.name : categoryInfo.name}
          </h1>
          <p className="text-xs text-neutral-500 mt-1 font-light">
            Tuyển tập {filteredAndSortedProducts.length} thiết kế tối giản chuẩn mực
          </p>
        </div>

        {/* THANH DANH MỤC CON NẰM NGANG PHÍA TRÊN LƯỚI: Dạng Pill Tabs mềm mại */}
        {categoryInfo.subcategories.length > 0 && (
          <div className="flex items-center space-x-2.5 overflow-x-auto pb-4 mb-6 scrollbar-none">
            <button
              onClick={() => setSelectedSubcategory('all')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap rounded-full transition-all shadow-2xs ${
                selectedSubcategory === 'all'
                  ? 'bg-black text-white shadow-md'
                  : 'bg-white text-neutral-600 border border-neutral-200/80 hover:border-black hover:text-black'
              }`}
            >
              Tất cả
            </button>
            {categoryInfo.subcategories.map(sub => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubcategory(sub.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap rounded-full transition-all shadow-2xs ${
                  selectedSubcategory === sub.id
                    ? 'bg-black text-white shadow-md'
                    : 'bg-white text-neutral-600 border border-neutral-200/80 hover:border-black hover:text-black'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* THANH BỘ LỌC VÀ SẮP XẾP: Bo tròn mềm mại rounded-2xl */}
        <div className="bg-white border border-neutral-200/70 rounded-2xl p-4 sm:p-5 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 shadow-xs">
          
          {/* Cụm Dropdown Bộ Lọc: Màu sắc, Kích cỡ, Khoảng giá */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-neutral-700 uppercase tracking-wider mr-1">
              <SlidersHorizontal size={14} />
              <span>BỘ LỌC:</span>
            </div>

            {/* Dropdown Màu sắc */}
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="bg-[#FAF9F6] border border-neutral-200 hover:border-neutral-400 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 text-neutral-800 transition-all cursor-pointer"
            >
              <option value="all">Màu sắc: Tất cả</option>
              {availableColors.map(color => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>

            {/* Dropdown Kích cỡ */}
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="bg-[#FAF9F6] border border-neutral-200 hover:border-neutral-400 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 text-neutral-800 transition-all cursor-pointer"
            >
              <option value="all">Kích cỡ: Tất cả</option>
              {availableSizes.map(size => (
                <option key={size} value={size}>Size {size}</option>
              ))}
            </select>

            {/* Dropdown Khoảng giá */}
            <select
              value={selectedPriceRange}
              onChange={(e) => setSelectedPriceRange(e.target.value)}
              className="bg-[#FAF9F6] border border-neutral-200 hover:border-neutral-400 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 text-neutral-800 transition-all cursor-pointer"
            >
              <option value="all">Khoảng giá: Tất cả</option>
              <option value="under-300">Dưới 300.000₫</option>
              <option value="300-500">300.000₫ - 500.000₫</option>
              <option value="above-500">Trên 500.000₫</option>
            </select>

            {/* Nút Xóa bộ lọc */}
            {(selectedColor !== 'all' || selectedSize !== 'all' || selectedPriceRange !== 'all') && (
              <button
                onClick={() => {
                  setSelectedColor('all');
                  setSelectedSize('all');
                  setSelectedPriceRange('all');
                }}
                className="text-xs text-red-600 hover:underline font-medium px-2 py-1"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          {/* Bên phải: Dropdown Sắp xếp theo */}
          <div className="flex items-center space-x-2.5 self-end lg:self-auto">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider whitespace-nowrap">
              Sắp xếp theo:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#FAF9F6] border border-neutral-200 hover:border-neutral-400 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-200 text-neutral-800 font-medium transition-all cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
            </select>
          </div>

        </div>

        {/* LƯỚI 4 CỘT SẢN PHẨM */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {displayedProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onViewDetail={onViewDetail}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center border border-dashed border-neutral-300/80 bg-white rounded-2xl p-8 shadow-xs">
            <p className="text-sm font-semibold text-neutral-700">Không tìm thấy sản phẩm phù hợp với bộ lọc</p>
            <p className="text-xs text-neutral-400 mt-1">Quý khách vui lòng thử chọn lại tiêu chí lọc khác.</p>
            <button
              onClick={() => {
                setSelectedColor('all');
                setSelectedSize('all');
                setSelectedPriceRange('all');
                setSelectedSubcategory('all');
              }}
              className="mt-4 px-6 py-2.5 bg-black text-white text-xs uppercase font-semibold tracking-wider rounded-xl hover:bg-neutral-800 transition-all shadow-sm"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        )}

        {/* NÚT XEM THÊM: Bo góc tròn êm ái */}
        {hasMore && (
          <div className="mt-14 text-center">
            <button
              onClick={() => setItemsPerPage(prev => prev + 8)}
              className="px-10 py-3.5 bg-black hover:bg-neutral-800 active:scale-95 text-white text-xs font-semibold uppercase tracking-[0.2em] rounded-full shadow-lg transition-all"
            >
              XEM THÊM SẢN PHẨM ({filteredAndSortedProducts.length - itemsPerPage} CÒN LẠI)
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
