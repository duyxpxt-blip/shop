

import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import { dbAdapter } from '../../../server/models/dbAdapter.js';
import { updateItemQuantity } from '../../utils/cartManager.js';

// ==============================================================================
// 1. ĐIỂM TÍCH HỢP 1: ĐĂNG NHẬP NGƯỜI DÙNG
// Mô phỏng luồng API POST /api/auth/login tương tác với CSDL và Bcrypt
// ==============================================================================
async function simulateLoginApi(reqBody) {
  const { email, password } = reqBody;

  // Bước 1: Kiểm tra dữ liệu đầu vào
  if (!email || !password) {
    return {
      status: 400,
      data: { success: false, message: 'Vui lòng nhập đầy đủ email và mật khẩu.' },
    };
  }

  // Bước 2: Tích hợp với CSDL qua dbAdapter để tìm user theo email
  const user = await dbAdapter.findUserByEmail(email);
  if (!user) {
    return {
      status: 404,
      data: { success: false, message: 'Tài khoản không tồn tại. Vui lòng đăng ký.' },
    };
  }

  // Bước 3: Tích hợp với thư viện Bcrypt để so sánh mật khẩu nhập vào với mật khẩu băm trong CSDL
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return {
      status: 400,
      data: { success: false, message: 'Mật khẩu không chính xác.' },
    };
  }

  // Đăng nhập thành công
  return {
    status: 200,
    data: {
      success: true,
      message: 'Đăng nhập thành công!',
      user: {
        id: user.id || user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role || 'customer',
      },
    },
  };
}

describe('BÀI KIỂM THỬ TÍCH HỢP HỆ THỐNG NOIR ATELIER', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ============================================================================
  // ĐIỂM TÍCH HỢP 1: Luồng Đăng nhập (Auth Controller <-> CSDL <-> Bcrypt)
  // ============================================================================
  describe('Điểm tích hợp 1: Xác thực Đăng nhập (Client <-> API Controller <-> CSDL & Bcrypt)', () => {

    // TC01: Đăng nhập thành công khi đúng email và mật khẩu
    it('TC01 [Thành công]: Nhập đúng email và mật khẩu -> CSDL tìm thấy user, Bcrypt so khớp khớp -> Đăng nhập 200 OK', async () => {
      // ARRANGE: Tạo tài khoản test trong CSDL với mật khẩu '123456' đã được mã hóa Bcrypt
      const testEmail = `login_success_${Date.now()}@noir.vn`;
      const plainPassword = 'CorrectPassword@123';
      const hashedPassword = await bcrypt.hash(plainPassword, 10);

      await dbAdapter.createUser({
        fullName: 'Nguyễn Văn Test',
        email: testEmail,
        password: hashedPassword,
        role: 'customer',
        isVerified: true,
      });

      // ACT: Gửi request đăng nhập với thông tin chính xác
      const response = await simulateLoginApi({
        email: testEmail,
        password: plainPassword,
      });

      // ASSERT: Kiểm tra phản hồi tích hợp
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.message).toBe('Đăng nhập thành công!');
      expect(response.data.user.email).toBe(testEmail);
    });

    // TC02: Nhập sai mật khẩu
    it('TC02 [Lỗi]: Nhập đúng email nhưng sai mật khẩu -> Bcrypt phát hiện không khớp -> Báo lỗi 400', async () => {
      // ARRANGE: Dùng tài khoản có sẵn trong CSDL
      const existingEmail = 'khachhang@noir.vn';

      // ACT: Đăng nhập với mật khẩu cố tình nhập sai
      const response = await simulateLoginApi({
        email: existingEmail,
        password: 'SaiMatKhauHoanToan999',
      });

      // ASSERT: Hệ thống phải từ chối đăng nhập
      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
      expect(response.data.message).toBe('Mật khẩu không chính xác.');
    });

    // TC03: Email không tồn tại trong CSDL
    it('TC03 [Lỗi]: Đăng nhập với email không tồn tại trong CSDL -> Báo lỗi 404', async () => {
      // ACT: Gửi email chưa từng đăng ký
      const response = await simulateLoginApi({
        email: 'email_chua_tung_ton_tai_9999@noir.vn',
        password: 'Password123',
      });

      // ASSERT: CSDL trả về null, API báo 404
      expect(response.status).toBe(404);
      expect(response.data.success).toBe(false);
      expect(response.data.message).toContain('Tài khoản không tồn tại');
    });
  });

  // ============================================================================
  // ĐIỂM TÍCH HỢP 2: Giỏ hàng & Kiểm tra Tồn kho (Cart <-> cartManager <-> maxStock)
  // ============================================================================
  describe('Điểm tích hợp 2: Quản lý Giỏ hàng & Đối soát Tồn kho (Cart <-> cartManager <-> maxStock)', () => {

    // TC04: Tăng số lượng trong giới hạn tồn kho
    it('TC04 [Thành công]: Tăng số lượng sản phẩm khi còn đủ tồn kho (newQuantity <= maxStock) -> Cập nhật UPDATED', () => {
      // ARRANGE: Giỏ hàng ban đầu có 1 áo sơ mi (số lượng = 2), tồn kho kho hàng = 10
      const cartKey = 'ao-so-mi-trang-L';
      const initialCart = [
        { cartKey, name: 'Áo sơ mi nam công sở', quantity: 2, price: 450000 },
      ];
      const maxStock = 10;
      const delta = +3; // Khách bấm tăng thêm 3 cái -> Tổng là 5

      // ACT: Thực hiện cập nhật giỏ hàng tích hợp với thông tin tồn kho
      const result = updateItemQuantity(initialCart, cartKey, delta, maxStock);

      // ASSERT: Số lượng được cập nhật thành công lên 5
      expect(result.success).toBe(true);
      expect(result.action).toBe('UPDATED');
      expect(result.items[0].quantity).toBe(5);
    });

    // TC05: Tăng số lượng vượt quá tồn kho tối đa
    it('TC05 [Lỗi vượt tồn kho]: Yêu cầu số lượng vượt quá tồn kho thực tế (newQuantity > maxStock) -> Từ chối', () => {
      // ARRANGE: Giỏ hàng đang có 8 sản phẩm, tồn kho tối đa chỉ còn 10
      const cartKey = 'quan-au-den-size-32';
      const initialCart = [
        { cartKey, name: 'Quần âu Slimfit', quantity: 8, price: 550000 },
      ];
      const maxStock = 10;
      const delta = +5; // Khách bấm mua thêm 5 cái -> 8 + 5 = 13 (vượt quá 10)

      // ACT: Gọi hàm cập nhật giỏ hàng
      const result = updateItemQuantity(initialCart, cartKey, delta, maxStock);

      // ASSERT: Thao tác bị từ chối, giỏ hàng giữ nguyên số lượng cũ
      expect(result.success).toBe(false);
      expect(result.message).toBe('Số lượng yêu cầu vượt quá tồn kho');
      expect(result.items[0].quantity).toBe(8); // Không bị đổi
    });

    // TC06: Giảm số lượng về 0 -> Tự động xóa khỏi giỏ hàng
    it('TC06 [Tự động xóa]: Giảm số lượng về <= 0 -> Bộ quản lý tự động loại bỏ sản phẩm khỏi giỏ hàng REMOVED', () => {
      // ARRANGE: Giỏ hàng đang có 1 áo polo, số lượng = 1
      const cartKey = 'ao-polo-noir-M';
      const initialCart = [
        { cartKey, name: 'Áo Polo Noir Classic', quantity: 1, price: 320000 },
      ];
      const delta = -1; // Khách bấm giảm 1 cái -> Số lượng về 0

      // ACT: Cập nhật giỏ hàng
      const result = updateItemQuantity(initialCart, cartKey, delta, 10);

      // ASSERT: Sản phẩm bị xóa hoàn toàn khỏi giỏ hàng
      expect(result.success).toBe(true);
      expect(result.action).toBe('REMOVED');
      expect(result.items.length).toBe(0); // Giỏ trống
    });
  });
});
