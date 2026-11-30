import React, { useState, memo } from 'react';
import { Eye, ShoppingBag, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';

function ProductCard({ 
  product, 
  onQuickView, 
  onViewDetail 
}) {
  const { addToCart } = useCart();
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const colors = product.colors || [];
  const currentColor = colors[selectedColorIndex] || colors[0] || {};
  const displayImage = currentColor.image || product.image || '/images/placeholder-product.svg';
  
  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    const defaultSize = (product.sizes && product.sizes[0]) || 'L';
    addToCart(product, currentColor, defaultSize, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div 
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-neutral-100 hover:border-neutral-300 hover:shadow-xl transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* KHUNG HÌNH ẢNH */}
      <div 
        className="relative aspect-[3/4] bg-neutral-100 overflow-hidden cursor-pointer"
        onClick={() => onViewDetail && onViewDetail(product)}
      >
        <img 
          src={displayImage} 
          alt={`${product.name}${currentColor.name ? ` - Màu ${currentColor.name}` : ''}`}
          width="400"
          height="533"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/placeholder-product.svg';
          }}
        />

        {/* HUY HIỆU (BADGES) */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.isNew && (
            <span className="bg-black text-white text-[9px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full shadow-xs">
              Mới
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-amber-600 text-white text-[9px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full shadow-xs">
              Bán chạy
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-rose-600 text-white text-[9px] font-bold tracking-wider px-2 py-0.5 uppercase rounded-full shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* NÚT THAO TÁC NHANH TRÊN ẢNH KHI HOVER */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView && onQuickView(product, currentColor);
            }}
            className="flex-1 py-2.5 px-3 bg-white/95 hover:bg-white text-black text-[11px] font-bold uppercase tracking-wider rounded-xl shadow-lg backdrop-blur-xs flex items-center justify-center space-x-1.5 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
            title="Xem nhanh sản phẩm"
          >
            <Eye size={13} />
            <span>Xem nhanh</span>
          </button>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="p-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl shadow-lg flex items-center justify-center transition-all hover:scale-[1.05] active:scale-95 cursor-pointer"
            title="Thêm nhanh vào giỏ hàng"
          >
            {justAdded ? <Check size={14} className="text-emerald-400" /> : <ShoppingBag size={14} />}
          </button>
        </div>
      </div>

      {/* THÔNG TIN SẢN PHẨM */}
      <div className="p-4 flex flex-col flex-1">
        {/* Phân loại danh mục con */}
        <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
          {product.subcategory ? product.subcategory.replace(/-/g, ' ') : 'NOIR ATELIER'}
        </p>

        {/* Tên sản phẩm */}
        <h3 
          className="text-xs sm:text-sm font-semibold text-neutral-900 mt-1 line-clamp-1 hover:text-black cursor-pointer transition-colors"
          onClick={() => onViewDetail && onViewDetail(product)}
          title={product.name}
        >
          {product.name}
        </h3>

        {/* Giá tiền */}
        <div className="flex items-baseline space-x-2 mt-2">
          <span className="text-sm font-extrabold text-black">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Swatches màu sắc */}
        {colors.length > 1 && (
          <div className="flex items-center space-x-1.5 mt-3 pt-2.5 border-t border-neutral-100">
            {colors.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColorIndex(idx);
                }}
                className={`w-3.5 h-3.5 rounded-full border transition-all cursor-pointer ${
                  selectedColorIndex === idx 
                    ? 'ring-2 ring-black ring-offset-1 scale-110' 
                    : 'border-black/20 hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
            <span className="text-[10px] text-neutral-400 font-medium ml-1">
              +{colors.length} màu
            </span>
          </div>
        )}
      </div>

    </div>
  );
}

export default memo(ProductCard);
