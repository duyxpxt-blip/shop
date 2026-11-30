

// [Node 1]: Khởi tạo & Kiểm tra đầu vào hợp lệ
export function updateItemQuantity(cartItems, cartKey, delta, maxStock = 10) {
  if (!Array.isArray(cartItems) || !cartKey) {
    return {
      success: false,
      items: cartItems,
      message: 'Dữ liệu đầu vào không hợp lệ',
    }; // [Node 2]
  }

  // [Node 3]: Tìm kiếm mặt hàng theo cartKey
  const itemIndex = cartItems.findIndex((item) => item.cartKey === cartKey);
  if (itemIndex === -1) {
    return {
      success: false,
      items: cartItems,
      message: 'Không tìm thấy sản phẩm trong giỏ hàng',
    }; // [Node 4]
  }

  // [Node 5]: Tính toán số lượng mới
  const currentItem = cartItems[itemIndex];
  const newQuantity = currentItem.quantity + delta;

  // [Node 6]: Kiểm tra điều kiện xóa khỏi giỏ hàng
  if (newQuantity <= 0) {
    const updated = cartItems.filter((item) => item.cartKey !== cartKey);
    return {
      success: true,
      items: updated,
      action: 'REMOVED',
    }; // [Node 7]
  }

  // [Node 8]: Kiểm tra điều kiện vượt tồn kho tối đa
  if (newQuantity > maxStock) {
    return {
      success: false,
      items: cartItems,
      message: 'Số lượng yêu cầu vượt quá tồn kho',
    }; // [Node 9]
  }

  // [Node 10]: Cập nhật số lượng mới hợp lệ
  const updated = [...cartItems];
  updated[itemIndex] = { ...currentItem, quantity: newQuantity };
  return {
    success: true,
    items: updated,
    action: 'UPDATED',
  }; // [Node 11]
}
