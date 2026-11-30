# 📖 HƯỚNG DẪN CÀI ĐẶT & VẬN HÀNH HỆ THỐNG "NOIR ATELIER"

Tài liệu hướng dẫn chi tiết dành cho lập trình viên và quản trị viên vận hành hệ thống website thời trang nam cao cấp **NOIR ATELIER**.

---

## 📑 MỤC LỤC
1. [Yêu cầu môi trường & Cài đặt](#1-yêu-cầu-môi-trường--cài-đặt)
2. [Cấu hình biến môi trường (.env)](#2-cấu-hình-biến-môi-trường-env)
3. [Hướng dẫn lấy Gmail App Password để gửi OTP](#3-hướng-dẫn-lấy-gmail-app-password-để-gửi-otp)
4. [Khởi chạy ứng dụng](#4-khởi-chạy-ứng-dụng)
5. [Quy trình Xác thực Email OTP (Khách hàng)](#5-quy-trình-xác-thực-email-otp-khách-hàng)
6. [Cổng Quản trị Admin riêng biệt (/admin)](#6-cổng-quản-trị-admin-riêng-biệt-admin)
7. [Quản lý & Cập nhật Hình ảnh Sản phẩm](#7-quản-lý--cập-nhật-hình-ảnh-sản-phẩm)
8. [Kiểm thử (Testing) & Đóng gói Production](#8-kiểm-thử-testing--đóng-gói-production)
9. [Tài khoản mẫu có sẵn](#9-tài-khoản-mẫu-có-sẵn)

---

## 1. Yêu cầu môi trường & Cài đặt

### Yêu cầu:
- **Node.js**: Phiên bản 18.x, 20.x hoặc mới hơn.
- **npm**: Đi kèm với Node.js.
- **Hệ điều hành**: Windows, macOS hoặc Linux.

### Cài đặt dependencies:
Mở terminal tại thư mục dự án `shop/`:
```bash
npm install
```

---

## 2. Cấu hình biến môi trường (`.env`)

Tạo hoặc chỉnh sửa file `.env` tại thư mục gốc của dự án:

```env
# Cấu hình Cổng & Môi trường
PORT=5000
NODE_ENV=development

# Chuỗi bí mật mã hóa JWT (BẮT BUỘC - Server sẽ không chạy nếu thiếu)
JWT_SECRET=noir_atelier_secret_key_luxury_2026

# Kết nối MongoDB Atlas (Nếu để trống hoặc không kết nối được, hệ thống tự động chuyển sang users.json)
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/noir_shop?retryWrites=true&w=majority

# Cấu hình gửi mail OTP qua Gmail SMTP
MAIL_USER=your_email@gmail.com
MAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
MAIL_FROM="NOIR ATELIER <noreply@noiratelier.vn>"
OTP_TTL_MINUTES=10
```

> 💡 **Lưu ý chế độ Development**: Nếu bạn chưa điền `MAIL_USER` và `MAIL_APP_PASSWORD`, hệ thống sẽ **tự động in mã OTP ra cửa sổ Terminal/Console của server** để bạn copy test nhanh mà không bắt buộc phải cấu hình Gmail ngay!

---

## 3. Hướng dẫn lấy Gmail App Password để gửi OTP

Để gửi email thật qua dịch vụ Gmail, bạn **không dùng mật khẩu đăng nhập thông thường** mà phải tạo **Mật khẩu ứng dụng (App Password)** gồm 16 ký tự:

1. **Bật Xác minh 2 bước (2-Step Verification)**:
   - Truy cập: [https://myaccount.google.com/signinoptions/two-step-verification](https://myaccount.google.com/signinoptions/two-step-verification)
   - Bật xác minh qua số điện thoại hoặc Google Prompt nếu tài khoản chưa bật.

2. **Tạo Mật khẩu ứng dụng**:
   - Truy cập thẳng vào link: [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   - Đặt tên ứng dụng (ví dụ: `NOIR ATELIER`) rồi nhấn **Tạo (Create)**.
   - Google sẽ hiển thị một chuỗi 16 chữ cái (dạng `abcd efgh ijkl mnop`).

3. **Dán vào file `.env`**:
   ```env
   MAIL_USER=email_cua_ban@gmail.com
   MAIL_APP_PASSWORD=abcdefghijklmnop
   ```
   *(Không cần nhập dấu cách giữa các chữ cái)*.

---

## 4. Khởi chạy ứng dụng

Hệ thống gồm 2 thành phần chạy song song:

### Cách 1: Chạy đồng thời bằng 2 cửa sổ Terminal
- **Terminal 1 - Chạy Backend API (Express + MongoDB/JSON):**
  ```bash
  npm run server
  ```
  *(Backend sẽ lắng nghe tại `http://localhost:5000`)*.

- **Terminal 2 - Chạy Frontend (Vite Dev Server):**
  ```bash
  npm run dev
  ```
  *(Frontend sẽ khởi chạy tại `http://localhost:5173`)*.

---

## 5. Quy trình Xác thực Email OTP (Khách hàng)

Hệ thống đã loại bỏ hoàn toàn việc đăng ký là có token ngay, luồng hoạt động chuẩn:

```
[Khách điền Form Đăng ký]
          │
          ▼
[Server lưu isVerified = false, sinh mã OTP 6 số]
          │
          ├──> Gửi OTP về Gmail (hoặc in ra console server nếu dev)
          │
          ▼
[Modal hiển thị 6 ô nhập mã OTP + Đếm ngược 60s]
          │
          ├──> Nhập đúng: isVerified = true, cấp JWT Token, đăng nhập thành công.
          ├──> Nhập sai > 5 lần: Khóa tạm thời, yêu cầu gửi lại mã mới.
          └──> Hết 60s: Nút "Gửi lại mã OTP" kích hoạt.
```

- Nếu khách hàng đăng nhập tài khoản chưa xác minh email: Server trả mã lỗi `403 EMAIL_NOT_VERIFIED`, giao diện tự động bật ngay màn hình nhập OTP và gửi lại mã mới vào hòm thư.

---

## 6. Cổng Quản trị Admin riêng biệt (`/admin`)

Trang quản trị đã được **tách thành 1 ứng dụng Multi-Page độc lập**:
- **Đường dẫn truy cập:** `http://localhost:5173/admin`
- **Giao diện:** Tối màu sang trọng (Dark Console), có sidebar và header độc lập, hoàn toàn không dính líu đến header, footer hay giỏ hàng của khách hàng.
- **Bảo mật:**
  - Token Admin có claim riêng `aud: 'admin'` và hết hạn sau 8 giờ.
  - Khách hàng không thể dùng tài khoản hay token thông thường để vào `/admin`.
  - Quản trị viên không thể dùng token admin để gọi các API khách hàng.
- **Tính năng trên Admin Console:**
  - Xem thống kê số lượng sản phẩm, danh mục, sản phẩm mới, bán chạy.
  - Thêm trang phục mới với đầy đủ thông số (giá bán, giá gốc, chất liệu, xuất xứ, phom dáng, size, màu sắc).
  - Khung **Live Preview** hiển thị ngay thẻ sản phẩm thực tế theo thời gian thực trước khi bấm đăng bán.
  - Quản lý kho hàng: Tìm kiếm, lọc theo danh mục, xóa sản phẩm trực tiếp khỏi hệ thống.

---

## 7. Quản lý & Cập nhật Hình ảnh Sản phẩm

Tất cả hình ảnh đã được chuẩn hóa để loại bỏ hotlink từ bên thứ ba, lưu trữ cục bộ:

- **Thư mục lưu trữ:** `public/images/products/<id>/`
- **Định dạng:** WebP hiện đại, chiều rộng tối đa 800px, dung lượng tối ưu chỉ ~48KB/ảnh (nhẹ hơn 90% so với ảnh gốc).
- **Quy tắc đặt tên file:** `<id>-<slug-san-pham>-<slug-mau>-<thu-tu>.webp`  
  *(Ví dụ: `sp-08-ao-so-mi-oxford-det-trang-so-mi-chuan-1.webp`)*
- **Chống giật khung hình (Layout Shift):** Mọi component (`ProductCard`, `QuickViewModal`, `ProductDetailPage`, `CartDrawer`) đều có sẵn `loading="lazy"`, `decoding="async"` và tỉ lệ khung hình cố định.
- **Ảnh dự phòng (Fallback):** Sử dụng vector trung tính tại `/images/placeholder-product.svg` khi ảnh bị lỗi mạng.

### Cập nhật ảnh cho 4 sản phẩm còn thiếu:
Xem file [`MANUAL_IMAGE_REPLACEMENT.md`](./MANUAL_IMAGE_REPLACEMENT.md) để biết danh sách 4 sản phẩm trước đây bị dùng sai loại ảnh (`sp-07` Tanktop, `sp-18` Dây lưng nâu, `sp-20` & `sp-38` Boxer).  
Để thay ảnh thật:
1. Thêm ảnh WebP mới vào thư mục `public/images/products/<id>/`.
2. Mở file `src/data/products.js`, tìm mã sản phẩm tương ứng và đổi đường dẫn `/images/placeholder-product.svg` thành đường dẫn ảnh mới.

---

## 8. Kiểm thử (Testing) & Đóng gói Production

### Chạy Unit Test:
```bash
npm run test:unit
```
- **Kết quả mong đợi:** 46 ca kiểm thử thành công (PASS).  
*(Lưu ý: 2 ca thất bại trong `failedDemo.test.js` là bài tập minh họa phát hiện lỗi Defect Detection của đề cương P1, không phải lỗi hệ thống).*

### Đóng gói Production:
```bash
npm run build
```
Lệnh sẽ biên dịch ra thư mục `dist/` gồm cả 2 trang HTML:
- `dist/index.html`: Web bán hàng cho khách.
- `dist/admin.html`: Cổng quản trị admin.

---

## 9. Tài khoản mẫu có sẵn

| Vai trò | Email đăng nhập | Mật khẩu | Phạm vi sử dụng |
|---|---|---|---|
| **Quản trị viên (Admin)** | `admin@noir.vn` | `123456` | Cổng `/admin` |
| **Khách hàng thân thiết** | `khachhang@noir.vn` | `123456` | Web mua sắm `http://localhost:5173/` |
