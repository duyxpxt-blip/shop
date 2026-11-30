import React, { useState, useEffect, useCallback } from 'react';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import TopBar from './components/layout/TopBar';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import CartDrawer from './components/cart/CartDrawer';
import QuickViewModal from './components/product/QuickViewModal';
import AuthModal from './components/auth/AuthModal';

// Pages
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import StoresPage from './pages/StoresPage';
import InfoPage from './pages/InfoPage';

// Data service
import { productService } from './services/productService';

function ShopApp() {
  const [currentRoute, setCurrentRoute] = useState('home'); // 'home' | 'ao-xuan-he' | 'quan' | 'phu-kien' | 'he-thong-cua-hang' | 'thong-tin' | 'cart' | 'checkout' | 'product-detail'
  const [currentSubcategory, setCurrentSubcategory] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  
  // Quick View Modal State
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewColor, setQuickViewColor] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Selected Product Detail State
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Tải dữ liệu sản phẩm ban đầu và cập nhật tức thì khi Admin thêm hàng mới
  useEffect(() => {
    let isMounted = true;
    const fetchProducts = () => {
      productService.getAllProducts().then(products => {
        if (isMounted) setAllProducts(products);
      });
    };
    fetchProducts();
    window.addEventListener('noir_products_updated', fetchProducts);
    return () => {
      isMounted = false;
      window.removeEventListener('noir_products_updated', fetchProducts);
    };
  }, []);

  // Điều hướng - bọc useCallback để tránh re-render TopBar/Header/Footer
  const handleNavigate = useCallback((routeId, subcategoryId = null) => {
    setCurrentRoute(routeId);
    setCurrentSubcategory(subcategoryId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Mở Quick View
  const handleOpenQuickView = useCallback((product, color = null) => {
    setQuickViewProduct(product);
    setQuickViewColor(color || (product.colors && product.colors[0]) || null);
    setIsQuickViewOpen(true);
  }, []);

  // Xem trang chi tiết đầy đủ
  const handleViewDetail = useCallback((product) => {
    setSelectedProduct(product);
    setCurrentRoute('product-detail');
    setIsQuickViewOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#121212]">
      {/* 1. THANH MỎNG TRÊN CÙNG (Hotline + Quản trị Admin + Tài khoản + Giỏ hàng) */}
      <TopBar onNavigate={handleNavigate} />

      {/* 2. HEADER DÍNH (Logo serif + Menu gạch chân + Mega Menu + Tìm kiếm bo tròn) */}
      <Header
        currentTab={currentRoute}
        onNavigate={handleNavigate}
        onSelectProduct={handleViewDetail}
      />

      {/* 3. NỘI DUNG CHÍNH (THEO TRANG ĐANG CHỌN) */}
      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            products={allProducts}
            onQuickView={handleOpenQuickView}
            onViewDetail={handleViewDetail}
            onNavigate={handleNavigate}
          />
        )}

        {(currentRoute === 'ao-xuan-he' || currentRoute === 'quan' || currentRoute === 'phu-kien') && (
          <CategoryPage
            categorySlug={currentRoute}
            subcategorySlug={currentSubcategory}
            products={allProducts}
            onQuickView={handleOpenQuickView}
            onViewDetail={handleViewDetail}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute === 'product-detail' && (
          <ProductDetailPage
            product={selectedProduct}
            allProducts={allProducts}
            onQuickView={handleOpenQuickView}
            onSelectProduct={handleViewDetail}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute === 'cart' && (
          <CartPage
            onNavigate={handleNavigate}
            onSelectProduct={handleViewDetail}
          />
        )}

        {currentRoute === 'checkout' && (
          <CheckoutPage
            onNavigate={handleNavigate}
            onBackToShopping={() => handleNavigate('home')}
          />
        )}

        {currentRoute === 'he-thong-cua-hang' && (
          <StoresPage onNavigate={handleNavigate} />
        )}

        {currentRoute === 'thong-tin' && (
          <InfoPage onNavigate={handleNavigate} />
        )}
      </main>

      {/* 4. FOOTER 4 CỘT */}
      <Footer onNavigate={handleNavigate} />

      {/* 5. NÚT VỀ ĐẦU TRANG CỐ ĐỊNH GÓC PHẢI DƯỚI */}
      <ScrollToTop />

      {/* 6. POPUP "MUA NHANH" (QUICK VIEW MODAL) */}
      <QuickViewModal
        product={quickViewProduct}
        initialColor={quickViewColor}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        onViewFullDetail={handleViewDetail}
      />

      {/* 7. GIỎ HÀNG (PANEL TRƯỢT TỪ BÊN PHẢI) */}
      <CartDrawer
        onCheckout={() => handleNavigate('checkout')}
        onViewCartPage={() => handleNavigate('cart')}
      />

      {/* 8. MODAL ĐĂNG NHẬP / ĐĂNG KÝ KHÁCH HÀNG */}
      <AuthModal onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ShopApp />
      </CartProvider>
    </AuthProvider>
  );
}
