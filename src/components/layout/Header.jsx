import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Menu as MenuIcon } from 'lucide-react';
import MegaMenu from './MegaMenu';
import { productService } from '../../services/productService';
import { formatCurrency } from '../../utils/format';

export default function Header({ 
  currentTab, 
  onNavigate, 
  onSelectProduct 
}) {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = useState('ao-xuan-he');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const megaMenuTimeout = useRef(null);
  const searchRef = useRef(null);

  // Xử lý tìm kiếm tức thì
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearching(true);
      productService.searchProducts(searchQuery).then(res => {
        setSearchResults(res);
        setIsSearching(false);
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Đóng dropdown tìm kiếm khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hủy timeout khi unmount
  useEffect(() => {
    return () => {
      if (megaMenuTimeout.current) clearTimeout(megaMenuTimeout.current);
    };
  }, []);

  const handleMouseEnterMega = (categorySlug) => {
    if (megaMenuTimeout.current) {
      clearTimeout(megaMenuTimeout.current);
      megaMenuTimeout.current = null;
    }
    if (categorySlug) {
      setActiveMegaCategory(categorySlug);
    }
    setIsMegaMenuOpen(true);
  };

  const handleMouseLeaveMega = () => {
    if (megaMenuTimeout.current) clearTimeout(megaMenuTimeout.current);
    megaMenuTimeout.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 280);
  };

  const handleCloseMegaImmediately = () => {
    if (megaMenuTimeout.current) {
      clearTimeout(megaMenuTimeout.current);
      megaMenuTimeout.current = null;
    }
    setIsMegaMenuOpen(false);
  };

  const navItems = [
    { id: 'home', label: 'TRANG CHỦ', isMega: false },
    { id: 'ao-xuan-he', label: 'ÁO XUÂN HÈ', isMega: true, categorySlug: 'ao-xuan-he' },
    { id: 'quan', label: 'QUẦN', isMega: true, categorySlug: 'quan' },
    { id: 'phu-kien', label: 'PHỤ KIỆN', isMega: true, categorySlug: 'phu-kien' },
    { id: 'he-thong-cua-hang', label: 'HỆ THỐNG CỬA HÀNG', isMega: false },
    { id: 'thong-tin', label: 'THÔNG TIN', isMega: false },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 lg:gap-6">
        
        {/* Nút mở Menu Mobile */}
        <button 
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
          className="lg:hidden p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors shrink-0"
          aria-label="Mở menu di động"
        >
          {isMobileNavOpen ? <X size={22} /> : <MenuIcon size={22} />}
        </button>

        {/* LOGO: Chữ Serif thanh mảnh, sang trọng ở góc trái */}
        <div 
          onClick={() => onNavigate('home')} 
          className="cursor-pointer group flex flex-col items-start justify-center select-none shrink-0 py-1"
        >
          <span className="font-serif text-xl sm:text-2xl lg:text-2xl xl:text-3xl font-medium tracking-[0.16em] xl:tracking-[0.2em] leading-tight text-neutral-900 group-hover:text-black transition-colors whitespace-nowrap">
            NOIR ATELIER
          </span>
          <span className="text-[8px] xl:text-[8.5px] uppercase tracking-[0.3em] xl:tracking-[0.38em] text-neutral-400 font-light mt-0.5 group-hover:text-neutral-600 transition-colors whitespace-nowrap">
            MENSWEAR EST. 2026
          </span>
        </div>

        {/* MENU Ở GIỮA: Chiều cao full h-full liền mạch với MegaMenu phía dưới */}
        <nav className="hidden lg:flex items-center space-x-3.5 xl:space-x-7 h-full shrink-0">
          {navItems.map(item => {
            const isActive = currentTab === item.id;
            const isHovered = isMegaMenuOpen && activeMegaCategory === item.categorySlug;
            return (
              <div 
                key={item.id}
                className="relative h-full flex items-center shrink-0"
                onMouseEnter={item.isMega ? () => handleMouseEnterMega(item.categorySlug) : handleCloseMegaImmediately}
                onMouseLeave={item.isMega ? handleMouseLeaveMega : undefined}
              >
                <button
                  onClick={() => {
                    handleCloseMegaImmediately();
                    onNavigate(item.id);
                  }}
                  className={`text-[11px] xl:text-[12px] font-bold uppercase tracking-[0.08em] xl:tracking-[0.14em] transition-all relative py-2 px-1 rounded-sm whitespace-nowrap ${
                    isActive || isHovered ? 'text-black' : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  {item.label}
                  {/* Gạch chân đậm nét, màu nổi cho mục đang active hoặc đang hover */}
                  {(isActive || isHovered) && (
                    <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-black rounded-full transition-all"></span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Ô TÌM KIẾM BO TRÒN CÓ ICON KÍNH LÚP BÊN PHẢI */}
        <div className="relative w-36 sm:w-44 lg:w-48 xl:w-64 shrink-0" ref={searchRef}>
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F4F3EE] hover:bg-[#EAE8E1] focus:bg-white text-xs text-neutral-800 placeholder-neutral-400 pl-4 pr-10 py-2.5 rounded-full border border-transparent focus:border-neutral-400/80 focus:ring-2 focus:ring-neutral-200/50 focus:outline-none transition-all shadow-2xs"
            />
            {searchQuery ? (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-neutral-400 hover:text-neutral-600 rounded-full"
              >
                <X size={14} />
              </button>
            ) : (
              <Search size={15} className="absolute right-3.5 text-neutral-400 pointer-events-none" />
            )}
          </div>

          {/* Dropdown kết quả tìm kiếm với bo góc tròn rounded-2xl */}
          {searchQuery && (
            <div className="absolute top-full right-0 w-80 sm:w-96 bg-white border border-neutral-200/80 shadow-2xl mt-2 z-50 overflow-hidden rounded-2xl animate-pop-in">
              <div className="p-3.5 bg-neutral-50/80 border-b border-neutral-100 flex justify-between items-center text-xs">
                <span className="font-semibold text-neutral-700">
                  {isSearching ? 'Đang tìm kiếm...' : `Kết quả tìm kiếm (${searchResults.length})`}
                </span>
                <span className="text-[11px] text-neutral-400">Nhấn để xem chi tiết</span>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100">
                {searchResults.length > 0 ? (
                  searchResults.map(prod => (
                    <div
                      key={prod.id}
                      onClick={() => {
                        onSelectProduct(prod);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="p-3 flex items-center space-x-3 hover:bg-neutral-50 cursor-pointer transition-colors"
                    >
                      <img 
                        src={prod.colors[0]?.image} 
                        alt={prod.name}
                        className="w-12 h-14 object-cover rounded-lg bg-neutral-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-900 truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 capitalize">
                          {prod.subcategory.replace(/-/g, ' ')}
                        </p>
                        <p className="text-xs font-bold text-black mt-0.5">
                          {formatCurrency(prod.price)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : !isSearching && (
                  <div className="p-6 text-center text-xs text-neutral-400">
                    Không tìm thấy sản phẩm phù hợp với từ khóa "{searchQuery}"
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MEGA MENU: Hover vào bất kỳ danh mục nào (Áo Xuân Hè, Quần, Phụ Kiện) */}
      <MegaMenu 
        isOpen={isMegaMenuOpen}
        categorySlug={activeMegaCategory}
        onSelectCategory={(catId, subId) => {
          handleCloseMegaImmediately();
          onNavigate(catId, subId);
        }}
        onSelectProduct={(product) => {
          handleCloseMegaImmediately();
          if (onSelectProduct) onSelectProduct(product);
          else onNavigate(product.category);
        }}
        onMouseEnter={() => {
          if (megaMenuTimeout.current) {
            clearTimeout(megaMenuTimeout.current);
            megaMenuTimeout.current = null;
          }
          setIsMegaMenuOpen(true);
        }}
        onMouseLeave={handleMouseLeaveMega}
        onClose={handleCloseMegaImmediately}
      />

      {/* MOBILE NAVIGATION DRAWER */}
      {isMobileNavOpen && (
        <div className="lg:hidden border-t border-neutral-200/80 bg-white px-6 py-6 space-y-4 animate-fade-in shadow-xl rounded-b-2xl">
          <div className="space-y-2">
            {navItems.map(item => (
              <div key={item.id} className="border-b border-neutral-100 pb-2">
                <button
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full text-left text-sm uppercase tracking-wider font-semibold py-2 px-2 rounded-lg flex items-center justify-between ${
                    currentTab === item.id ? 'text-black font-bold bg-neutral-100' : 'text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {currentTab === item.id && <span className="w-2 h-2 bg-black rounded-full"></span>}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
