import { describe, it, expect, beforeEach } from 'vitest';
import { updateItemQuantity } from '../../utils/cartManager.js';

describe('Bộ 10 Unit Tests - Quản lý giỏ hàng (CartManager)', () => {
  let mockCart;

  // Chuẩn bị dữ liệu giỏ hàng mẫu trước mỗi ca kiểm thử (Arrange)
  beforeEach(() => {
    mockCart = [
      {
        cartKey: 'SP01-DEN-M',
        productId: 'SP01',
        name: 'Áo Blazer Noir',
        quantity: 2,
        price: 850000,
      },
      {
        cartKey: 'SP02-TRANG-L',
        productId: 'SP02',
        name: 'Quần Tây Atelier',
        quantity: 5,
        price: 650000,
      },
    ];
  });

  // ==========================================
  // NHÓM 1: CÁC CA KIỂM THỬ THẤT BẠI / NGOẠI LỆ (NEGATIVE - FAIL CASES)
  // ==========================================

  // TC01: Kiểm tra cartItems là null hoặc undefined
  it('TC01 [Fail - Invalid Input]: Trả về lỗi khi cartItems là null hoặc undefined', () => {
    const res = updateItemQuantity(null, 'SP01-DEN-M', 1);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Dữ liệu đầu vào không hợp lệ');
  });

  // TC02: Kiểm tra cartKey là chuỗi rỗng
  it('TC02 [Fail - Invalid Input]: Trả về lỗi khi cartKey là chuỗi rỗng', () => {
    const res = updateItemQuantity(mockCart, '', 1);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Dữ liệu đầu vào không hợp lệ');
  });

  // TC03: Kiểm tra sản phẩm không tồn tại trong giỏ hàng
  it('TC03 [Fail - Not Found]: Trả về lỗi khi không tìm thấy sản phẩm trong giỏ hàng', () => {
    const res = updateItemQuantity(mockCart, 'SP99-KHONG-CO', 1);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Không tìm thấy sản phẩm trong giỏ hàng');
  });

  // TC04: Kiểm tra tăng số lượng vượt quá giới hạn tồn kho maxStock
  it('TC04 [Fail - Out of Stock]: Trả về lỗi khi số lượng mới vượt quá giới hạn tồn kho', () => {
    // SP02 có quantity = 5, tăng +6 = 11 > maxStock (10)
    const res = updateItemQuantity(mockCart, 'SP02-TRANG-L', 6, 10);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Số lượng yêu cầu vượt quá tồn kho');
  });

  // TC05: Kiểm tra thao tác trên giỏ hàng rỗng
  it('TC05 [Fail - Empty Cart]: Báo lỗi khi thao tác trên giỏ hàng rỗng', () => {
    const res = updateItemQuantity([], 'SP01-DEN-M', 1);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Không tìm thấy sản phẩm trong giỏ hàng');
  });

  // ==========================================
  // NHÓM 2: CÁC CA KIỂM THỬ THÀNH CÔNG (POSITIVE - PASS CASES)
  // ==========================================

  // TC06: Tăng số lượng sản phẩm thành công
  it('TC06 [Pass - Update]: Tăng số lượng thành công khi giá trị hợp lệ', () => {
    // SP01 có quantity = 2, tăng +1 -> 3
    const res = updateItemQuantity(mockCart, 'SP01-DEN-M', 1, 10);
    expect(res.success).toBe(true);
    expect(res.action).toBe('UPDATED');
    expect(res.items.find((i) => i.cartKey === 'SP01-DEN-M').quantity).toBe(3);
  });

  // TC07: Giảm số lượng hợp lệ mà không xóa khỏi giỏ
  it('TC07 [Pass - Update]: Giảm số lượng hợp lệ mà không xóa khỏi giỏ', () => {
    // SP02 có quantity = 5, giảm -2 -> 3
    const res = updateItemQuantity(mockCart, 'SP02-TRANG-L', -2, 10);
    expect(res.success).toBe(true);
    expect(res.action).toBe('UPDATED');
    expect(res.items.find((i) => i.cartKey === 'SP02-TRANG-L').quantity).toBe(3);
  });

  // TC08: Giảm số lượng về đúng 0 -> Tự động xóa khỏi giỏ
  it('TC08 [Pass - Boundary]: Tự động xóa sản phẩm khi số lượng giảm về đúng 0', () => {
    const singleCart = [{ cartKey: 'SP01-DEN-M', quantity: 1, price: 850000 }];
    const res = updateItemQuantity(singleCart, 'SP01-DEN-M', -1);
    expect(res.success).toBe(true);
    expect(res.action).toBe('REMOVED');
    expect(res.items.length).toBe(0);
  });

  // TC09: Delta âm lớn làm số lượng < 0 -> Tự động xóa khỏi giỏ
  it('TC09 [Pass - Remove Negative]: Tự động xóa sản phẩm khi delta âm làm số lượng nhỏ hơn 0', () => {
    // SP01 có quantity = 2, giảm -10 -> <= 0
    const res = updateItemQuantity(mockCart, 'SP01-DEN-M', -10);
    expect(res.success).toBe(true);
    expect(res.action).toBe('REMOVED');
    expect(res.items.find((i) => i.cartKey === 'SP01-DEN-M')).toBeUndefined();
    expect(res.items.length).toBe(1);
  });

  // TC10: Tăng số lượng chạm trần tồn kho tối đa (newQuantity == maxStock)
  it('TC10 [Pass - Boundary Max]: Cập nhật thành công khi số lượng chạm trần tồn kho tối đa', () => {
    // SP01 có quantity = 2, tăng +8 -> đúng bằng maxStock = 10
    const res = updateItemQuantity(mockCart, 'SP01-DEN-M', 8, 10);
    expect(res.success).toBe(true);
    expect(res.action).toBe('UPDATED');
    expect(res.items.find((i) => i.cartKey === 'SP01-DEN-M').quantity).toBe(10);
  });
});
