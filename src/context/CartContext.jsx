import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const CART_STORAGE_KEY = 'noir_atelier_cart_v1';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Không thể đọc giỏ hàng từ localStorage:', e);
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Không thể lưu giỏ hàng vào localStorage:', e);
    }
  }, [cartItems]);

  // Thêm vào giỏ hàng
  const addToCart = (product, color, size, quantity = 1) => {
    const itemKey = `${product.id}-${color.name}-${size}`;
    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.cartKey === itemKey);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        const newItem = {
          cartKey: itemKey,
          productId: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          color: color.name,
          colorHex: color.hex,
          size: size,
          image: color.image || product.colors[0].image,
          quantity: quantity
        };
        return [newItem, ...prev];
      }
    });
    // Mở drawer giỏ hàng ngay khi thêm thành công như yêu cầu
    setIsDrawerOpen(true);
  };

  // Cập nhật số lượng
  const updateQuantity = (cartKey, delta) => {
    setCartItems(prev => prev.map(item => {
      if (item.cartKey === cartKey) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  // Xóa sản phẩm khỏi giỏ
  const removeFromCart = (cartKey) => {
    setCartItems(prev => prev.filter(item => item.cartKey !== cartKey));
  };

  // Làm rỗng giỏ (sau khi thanh toán)
  const clearCart = () => {
    setCartItems([]);
  };

  // Tổng số lượng sản phẩm (để hiện số lượng màu đỏ trên Header)
  const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Tổng tiền tạm tính
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      totalCount,
      subtotal,
      isDrawerOpen,
      setIsDrawerOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart phải được dùng trong CartProvider');
  return context;
};
