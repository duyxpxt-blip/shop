import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { CATEGORIES } from '../../data/categories';
import { PRODUCTS } from '../../data/products';

export default function MegaMenu({ 
  isOpen, 
  categorySlug = 'ao-xuan-he',
  onSelectCategory, 
  onSelectProduct,
  onMouseEnter,
  onMouseLeave,
  onClose 
}) {
  if (!isOpen) return null;

  // Lấy thông tin danh mục theo categorySlug
  const category = CATEGORIES.find(c => c.slug === categorySlug) || CATEGORIES[0];
  const categoryProducts = PRODUCTS.filter(p => p.category === category.slug);

  // Danh mục con với số lượng sản phẩm thực tế
  const subcategories = (category.subcategories || []).map(sub => {
    const count = categoryProducts.filter(p => p.subcategory === sub.id).length;
    return {
      ...sub,
      count: count > 0 ? `${count} mẫu` : 'Bộ sưu tập'
    };
  });

  // 3 sản phẩm nổi bật
  const featuredCandidates = categoryProducts.filter(p => p.isFeatured || p.isBestSeller);
  const featuredProducts = (featuredCandidates.length >= 3 ? featuredCandidates : categoryProducts).slice(0, 3);

  return (
    <div 
      className="absolute top-full left-0 w-full bg-white border-b border-neutral-200 shadow-2xl z-50 animate-fade-in before:content-[''] before:absolute before:-top-3 before:left-0 before:w-full before:h-3"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-8">
        <div className="grid grid-cols-12 gap-8 items-start">
          
          {/* CỘT TRÁI: DANH SÁCH DANH MỤC CON - MÀU NỔI BẬT DỄ NHÌN */}
          <div className="col-span-4 border-r border-neutral-200/80 pr-8">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b-2 border-neutral-900">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-black"></span>
                <span className="text-xs font-black uppercase tracking-[0.18em] text-neutral-950">
                  DANH MỤC {category.name}
                </span>
              </div>
              <button 
                onClick={() => { onSelectCategory(category.slug); onClose(); }}
                className="text-xs font-bold text-neutral-600 hover:text-black flex items-center space-x-1 px-2.5 py-1 rounded-lg hover:bg-neutral-100 transition-all group"
              >
                <span>Xem tất cả</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <ul className="space-y-1.5">
              {subcategories.map(sub => (
                <li key={sub.id}>
                  <button
                    onClick={() => {
                      onSelectCategory(category.slug, sub.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between text-left py-2.5 px-3.5 rounded-xl font-medium text-xs sm:text-[13px] text-neutral-800 hover:text-white hover:bg-neutral-950 transition-all duration-200 group shadow-2xs hover:shadow-md hover:translate-x-1.5 cursor-pointer"
                  >
                    <span className="font-semibold group-hover:text-white tracking-wide transition-colors">
                      {sub.name}
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 group-hover:bg-neutral-800 group-hover:text-neutral-200 transition-colors">
                        {sub.count}
                      </span>
                      <ArrowRight size={13} className="text-neutral-400 group-hover:text-white opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* CỘT PHẢI: 3 SẢN PHẨM NỔI BẬT THEO DANH MỤC */}
          <div className="col-span-8">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-neutral-200/80">
              <div className="flex items-center space-x-2">
                <Sparkles size={14} className="text-neutral-900" />
                <span className="text-xs font-black uppercase tracking-[0.18em] text-neutral-950">
                  SẢN PHẨM NỔI BẬT
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-white px-2.5 py-0.5 rounded-full">
                  BST {category.name}
                </span>
              </div>
              <span className="text-xs font-semibold text-neutral-400">
                Thiết kế giới hạn & Best-seller
              </span>
            </div>

            <div className="grid grid-cols-3 gap-5">
              {featuredProducts.map(product => (
                <div 
                  key={product.id}
                  onClick={() => {
                    if (onSelectProduct) onSelectProduct(product);
                    else onSelectCategory(category.slug, product.subcategory);
                    onClose();
                  }}
                  className="group cursor-pointer bg-white border border-neutral-200/90 hover:border-black rounded-2xl p-3 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* KHUNG ẢNH SẢN PHẨM */}
                    <div className="relative aspect-[4/5] bg-gradient-to-b from-[#F6F5F2] to-[#EFECE6] rounded-xl overflow-hidden mb-3">
                      <img 
                        src={product.colors?.[0]?.image || product.image || ''} 
                        alt={product.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="bg-black/90 backdrop-blur-xs text-white text-[9px] font-bold tracking-wider px-2.5 py-0.5 uppercase rounded-full shadow-sm">
                          Nổi bật
                        </span>
                      </div>
                    </div>

                    {/* TÊN VÀ DANH MỤC */}
                    <h4 className="text-xs sm:text-[13px] font-bold text-neutral-900 group-hover:text-black line-clamp-1 transition-colors leading-tight">
                      {product.name}
                    </h4>
                    <p className="text-[11px] text-neutral-500 font-medium capitalize mt-0.5">
                      {product.subcategory?.replace(/-/g, ' ')}
                    </p>
                  </div>

                  {/* GIÁ TIỀN & NÚT XEM MẪU */}
                  <div className="mt-2.5 pt-2.5 border-t border-neutral-100 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs sm:text-sm font-extrabold text-neutral-950">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-[10px] text-neutral-400 line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-black group-hover:translate-x-1 transition-transform flex items-center space-x-1">
                      <span>Xem mẫu</span>
                      <ArrowRight size={12} />
                    </span>
                  </div>

                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
