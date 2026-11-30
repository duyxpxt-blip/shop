import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Check, ChevronRight, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';

export default function QuickViewModal({ 
  product, 
  initialColor, 
  isOpen, 
  onClose, 
  onViewFullDetail 
}) {
  const { addToCart } = useCart();

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState('L');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (product) {
      const color = initialColor || product.colors?.[0] || null;
      setSelectedColor(color);
      setSelectedSize((product.sizes && product.sizes[0]) || 'L');
      setQuantity(1);
      setActiveImage(color?.image || product.image || '');
      setIsAdded(false);
    }
  }, [product, initialColor, isOpen]);

  if (!isOpen || !product) return null;

  const handleColorSelect = (color) => {
    setSelectedColor(color);
    if (color.image) {
      setActiveImage(color.image);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, selectedColor, selectedSize, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1000);
  };

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="fixed inset-0" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl z-10 border border-neutral-100 grid grid-cols-1 md:grid-cols-2">
        
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-white/80 hover:bg-white text-neutral-500 hover:text-black rounded-full shadow-xs transition-all cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* 1. HÌNH ẢNH SẢN PHẨM */}
        <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
          <img
            src={activeImage || product.image || '/images/placeholder-product.svg'}
            alt={`${product.name}${selectedColor?.name ? ` - Màu ${selectedColor.name}` : ''}`}
            width="600"
            height="800"
            className="w-full h-full object-cover object-top"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/placeholder-product.svg';
            }}
          />
          {discountPercent > 0 && (
            <span className="absolute top-4 left-4 bg-rose-600 text-white text-[10px] font-bold px-2.5 py-1 uppercase rounded-full">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* 2. CHI TIẾT & CHỌN SIZE/MÀU */}
        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest">
              {product.category} / {product.subcategory}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-neutral-900 mt-1">
              {product.name}
            </h2>

            {/* Giá */}
            <div className="flex items-baseline space-x-3 mt-3">
              <span className="text-xl font-bold text-black">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs text-neutral-500 mt-3 line-clamp-2 leading-relaxed">
              {product.description || 'Thiết kế cao cấp độc quyền từ NOIR ATELIER.'}
            </p>

            {/* Chọn màu sắc */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-100">
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                  Màu sắc: <span className="font-normal text-neutral-500">{selectedColor?.name}</span>
                </label>
                <div className="flex items-center space-x-2">
                  {product.colors.map((c, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleColorSelect(c)}
                      className={`w-7 h-7 rounded-full border transition-all cursor-pointer ${
                        selectedColor?.name === c.name
                          ? 'ring-2 ring-black ring-offset-2 scale-110'
                          : 'border-black/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Chọn kích thước */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-4">
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
                  Kích cỡ (Size)
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                        selectedSize === s
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Số lượng */}
            <div className="mt-4 flex items-center space-x-3">
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                Số lượng:
              </label>
              <div className="flex items-center border border-neutral-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2.5 py-1 text-neutral-600 hover:text-black font-bold text-xs"
                >
                  -
                </button>
                <span className="px-3 py-1 text-xs font-bold text-neutral-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-2.5 py-1 text-neutral-600 hover:text-black font-bold text-xs"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Nút hành động */}
          <div className="space-y-2 pt-4 border-t border-neutral-100">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-md ${
                isAdded 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-black hover:bg-neutral-800 text-white active:scale-98'
              }`}
            >
              {isAdded ? (
                <>
                  <Check size={16} />
                  <span>ĐÃ THÊM VÀO GIỎ HÀNG</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={16} />
                  <span>THÊM VÀO GIỎ HÀNG</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onViewFullDetail && onViewFullDetail(product);
              }}
              className="w-full py-2.5 text-center text-xs font-semibold text-neutral-500 hover:text-black flex items-center justify-center space-x-1 cursor-pointer"
            >
              <span>Xem trang chi tiết sản phẩm</span>
              <ArrowRight size={13} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
