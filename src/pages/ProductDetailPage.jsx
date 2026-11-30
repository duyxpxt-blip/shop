import React, { useState, useEffect } from 'react';
import { ChevronRight, ArrowLeft, Check, AlertCircle, ShoppingBag, ShieldCheck, RefreshCw, Truck } from 'lucide-react';
import { formatCurrency } from '../utils/format';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/product/ProductCard';

export default function ProductDetailPage({ 
  product, 
  allProducts, 
  onQuickView, 
  onSelectProduct, 
  onNavigate 
}) {
  const { addToCart } = useCart();

  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0] || null);
      setSelectedSize(null);
      setQuantity(1);
      setActiveImageIndex(0);
      setValidationError('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product]);

  if (!product) return null;

  const colorImages = (selectedColor && selectedColor.images && selectedColor.images.length > 0)
    ? selectedColor.images
    : (selectedColor?.image ? [selectedColor.image] : [product.colors?.[0]?.image || product.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80']);

  const activeImage = colorImages[activeImageIndex] || colorImages[0];

  const handleBuyNow = () => {
    if (!selectedColor || !selectedSize) {
      setValidationError('Vui lòng chọn size hoặc màu mà bạn thích.');
      return;
    }
    addToCart(product, selectedColor, selectedSize, quantity);
  };

  // Sản phẩm liên quan cùng danh mục
  const relatedProducts = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center space-x-2 text-xs text-neutral-500 mb-8">
          <button onClick={() => onNavigate('home')} className="hover:text-black transition-colors">
            Trang chủ
          </button>
          <ChevronRight size={12} className="text-neutral-400" />
          <button onClick={() => onNavigate(product.category)} className="hover:text-black uppercase transition-colors">
            {product.category.replace(/-/g, ' ')}
          </button>
          <ChevronRight size={12} className="text-neutral-400" />
          <span className="text-black font-semibold line-clamp-1">{product.name}</span>
        </nav>

        {/* KHỐI CHI TIẾT SẢN PHẨM: Bo góc mềm mại */}
        <div className="bg-white border border-neutral-200/70 rounded-3xl p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-20">
          
          {/* CỘT TRÁI: GALLERY ẢNH (7 cột) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            
            {/* Cột ảnh thu nhỏ */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto max-h-[560px] sm:w-24 flex-shrink-0">
              {colorImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`aspect-[4/5] w-16 sm:w-full overflow-hidden rounded-xl border-2 transition-all flex-shrink-0 bg-neutral-100 ${
                    activeImageIndex === idx ? 'border-black ring-2 ring-black/10' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img 
                    src={img} 
                    alt={`${product.name} - Thumbnail ${idx + 1}`} 
                    width="96"
                    height="120"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top" 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/placeholder-product.svg';
                    }}
                  />
                </button>
              ))}
            </div>

            {/* Ảnh lớn chính */}
            <div className="relative flex-1 aspect-[4/5] bg-[#F5F5F3] rounded-2xl overflow-hidden shadow-inner">
              <img
                src={activeImage}
                alt={`${product.name}${selectedColor?.name ? ` - Màu ${selectedColor.name}` : ''}`}
                width="700"
                height="875"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/placeholder-product.svg';
                }}
              />
            </div>

          </div>

          {/* CỘT PHẢI: THÔNG TIN MUA HÀNG (5 cột) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest">
                NOIR ATELIER COLLECTION
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-neutral-900 mt-1">
                {product.name}
              </h1>
              
              <div className="flex items-baseline space-x-3 mt-3">
                <span className="text-2xl font-bold text-neutral-950 tracking-tight">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Chọn màu */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
                Màu sắc: <span className="text-black font-bold">{selectedColor?.name}</span>
              </label>
              <div className="flex items-center space-x-2.5">
                {product.colors.map((c) => {
                  const isSelected = selectedColor?.name === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => {
                        setSelectedColor(c);
                        setActiveImageIndex(0);
                        setValidationError('');
                      }}
                      className={`w-8 h-8 rounded-full p-0.5 border-2 transition-all flex items-center justify-center ${
                        isSelected ? 'border-neutral-900 ring-2 ring-neutral-400/40 scale-105' : 'border-neutral-300 hover:border-black'
                      }`}
                    >
                      <span className="w-full h-full rounded-full border border-black/10 block" style={{ backgroundColor: c.hex }} />
                      {isSelected && <Check size={12} className={c.hex === '#FFFFFF' ? 'text-black' : 'text-white'} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chọn size */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Kích cỡ: <span className="text-black font-bold">{selectedSize || 'Chưa chọn'}</span>
                </label>
                <span className="text-[11px] text-neutral-400 underline cursor-pointer">Hướng dẫn chọn size</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setSelectedSize(s); setValidationError(''); }}
                    className={`min-w-11 h-11 px-3.5 flex items-center justify-center text-xs font-semibold uppercase rounded-xl border transition-all ${
                      selectedSize === s
                        ? 'bg-black text-white border-black shadow-sm ring-1 ring-black scale-105'
                        : 'bg-white text-neutral-800 border-neutral-300 hover:border-black hover:bg-neutral-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Lỗi xác thực */}
            {validationError && (
              <div className="p-3 bg-red-50/90 border border-red-200/80 rounded-xl text-red-600 text-xs flex items-center space-x-2">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Nút Sở hữu ngay: Bo góc tròn êm ái */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleBuyNow}
                className="w-full py-4 bg-black hover:bg-neutral-800 active:scale-[0.99] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                <ShoppingBag size={16} />
                <span>SỞ HỮU NGAY</span>
              </button>
            </div>

            {/* Cam kết đặc quyền: Bo tròn nhẹ */}
            <div className="border-t border-neutral-100 pt-5 space-y-3 text-xs text-neutral-600">
              <div className="flex items-center space-x-3">
                <Truck size={16} className="text-black" />
                <span>Miễn phí vận chuyển toàn quốc cho đơn từ 500.000₫</span>
              </div>
              <div className="flex items-center space-x-3">
                <RefreshCw size={16} className="text-black" />
                <span>Hỗ trợ đổi size trong vòng 15 ngày tận nơi</span>
              </div>
              <div className="flex items-center space-x-3">
                <ShieldCheck size={16} className="text-black" />
                <span>Đồng kiểm khi nhận hàng, cam kết 100% chất lượng chuẩn</span>
              </div>
            </div>

            {/* Mô tả & Thông số */}
            <div className="border-t border-neutral-100 pt-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-2">MÔ TẢ THIẾT KẾ</h4>
                <p className="text-xs text-neutral-600 leading-relaxed font-light">{product.description}</p>
              </div>

              {product.specifications && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-2">THÔNG SỐ CHI TIẾT</h4>
                  <div className="divide-y divide-neutral-100 text-xs text-neutral-600">
                    {Object.entries(product.specifications).map(([key, val]) => (
                      <div key={key} className="py-2 flex justify-between">
                        <span className="text-neutral-400">{key}:</span>
                        <span className="font-medium text-black text-right">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* SẢN PHẨM TƯƠNG TỰ */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-neutral-200/70 pt-16">
            <h3 className="font-serif text-2xl font-medium uppercase text-neutral-900 mb-8 text-center">
              THIẾT KẾ CÙNG BỘ SƯU TẬP
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(p => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onQuickView={onQuickView}
                  onViewDetail={onSelectProduct}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
