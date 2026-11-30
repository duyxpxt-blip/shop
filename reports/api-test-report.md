# BÁO CÁO KẾT QUẢ KIỂM THỬ TỰ ĐỘNG API

- **Thời điểm thực thi:** 2026-11-30T12:21:43.325Z
- **Tổng số File kiểm thử:** 4 (4 Passed, 0 Failed)
- **Tổng số Test Cases:** 37
- **Thành công (Passed):** 37 (100.0%)
- **Thất bại (Failed):** 0
- **Bỏ qua (Pending/Skipped):** 0
- **Tổng thời gian thực thi:** 0.94s
- **Báo cáo HTML trực quan:** `reports/html/index.html`

## 1. Tổng hợp theo từng File kiểm thử

| File kiểm thử | Tổng ca | Thành công | Thất bại | Trạng thái |
|---|:---:|:---:|:---:|:---:|
| `src/test/api/admin.api.test.js` | 13 | 13 | 0 | **PASS** |
| `src/test/api/businessFlow.api.test.js` | 7 | 7 | 0 | **PASS** |
| `src/test/api/login.api.test.js` | 10 | 10 | 0 | **PASS** |
| `src/test/api/products.api.test.js` | 7 | 7 | 0 | **PASS** |

## 2. Chi tiết từng kịch bản kiểm thử

| STT | File | Kịch bản kiểm thử | Thời gian | Trạng thái |
|:---:|---|---|---:|:---:|
| 1 | `admin.api.test.js` | TC-A00a: Đăng nhập Admin hợp lệ → 200, nhận token có role admin | 92ms | **PASS** |
| 2 | `admin.api.test.js` | TC-A00b: Tài khoản khách hàng đăng nhập cổng Admin → 403 NOT_ADMIN | 83ms | **PASS** |
| 3 | `admin.api.test.js` | TC-A00c: Đăng nhập Admin sai mật khẩu → 400 | 80ms | **PASS** |
| 4 | `admin.api.test.js` | TC-A01: Thêm sản phẩm với token admin → 201, trả về product mới | 7ms | **PASS** |
| 5 | `admin.api.test.js` | TC-A02: Thêm sản phẩm thiếu tên → 400, "Thiếu tên hoặc giá sản phẩm" | 4ms | **PASS** |
| 6 | `admin.api.test.js` | TC-A02b: Thêm sản phẩm thiếu giá → 400, "Thiếu tên hoặc giá sản phẩm" | 5ms | **PASS** |
| 7 | `admin.api.test.js` | TC-A02c: Thêm sản phẩm body rỗng → 400, "Thiếu tên hoặc giá sản phẩm" | 5ms | **PASS** |
| 8 | `admin.api.test.js` | TC-A03: Thêm sản phẩm không gửi token → 401 Unauthorized | 3ms | **PASS** |
| 9 | `admin.api.test.js` | TC-A04: Thêm sản phẩm với token khách hàng → 401 (sai audience) | 3ms | **PASS** |
| 10 | `admin.api.test.js` | TC-A05: Cập nhật sản phẩm → 200, product đã cập nhật | 6ms | **PASS** |
| 11 | `admin.api.test.js` | TC-A05b: Cập nhật sản phẩm không tồn tại → 404 | 8ms | **PASS** |
| 12 | `admin.api.test.js` | TC-A06: Xóa sản phẩm không tồn tại → 404 | 5ms | **PASS** |
| 13 | `admin.api.test.js` | TC-A07: Xóa sản phẩm đã tạo bởi TC-A01 → 200 | 5ms | **PASS** |
| 14 | `businessFlow.api.test.js` | Bước 1: Admin đăng nhập thành công → nhận token | 129ms | **PASS** |
| 15 | `businessFlow.api.test.js` | Bước 2: Admin thêm sản phẩm mới → 201, nhận product ID | 7ms | **PASS** |
| 16 | `businessFlow.api.test.js` | Bước 3: Sản phẩm mới xuất hiện trong GET /api/products và GET /api/products/:id | 15ms | **PASS** |
| 17 | `businessFlow.api.test.js` | Bước 4: Admin cập nhật giá sản phẩm → 200 | 6ms | **PASS** |
| 18 | `businessFlow.api.test.js` | Bước 5: Xác nhận giá đã cập nhật qua GET /api/products/:id | 11ms | **PASS** |
| 19 | `businessFlow.api.test.js` | Bước 6: Admin xóa sản phẩm → 200 | 5ms | **PASS** |
| 20 | `businessFlow.api.test.js` | Bước 7: Sản phẩm đã xóa → GET trả về 404 | 8ms | **PASS** |
| 21 | `login.api.test.js` | TC-L01: Đăng nhập thành công với email và mật khẩu hợp lệ → 200, có token | 122ms | **PASS** |
| 22 | `login.api.test.js` | TC-L02: Sai mật khẩu → 400, báo lỗi mật khẩu không chính xác | 87ms | **PASS** |
| 23 | `login.api.test.js` | TC-L03: Email không tồn tại → 404, báo lỗi tài khoản không tồn tại | 4ms | **PASS** |
| 24 | `login.api.test.js` | TC-L04: Body rỗng → 400, báo lỗi thiếu email và mật khẩu | 3ms | **PASS** |
| 25 | `login.api.test.js` | DD-L01: Đăng nhập thành công với tài khoản khách hàng | 82ms | **PASS** |
| 26 | `login.api.test.js` | DD-L02: Sai mật khẩu | 83ms | **PASS** |
| 27 | `login.api.test.js` | DD-L03: Email không tồn tại | 3ms | **PASS** |
| 28 | `login.api.test.js` | DD-L04: Thiếu email | 2ms | **PASS** |
| 29 | `login.api.test.js` | DD-L05: Thiếu mật khẩu | 3ms | **PASS** |
| 30 | `login.api.test.js` | DD-L06: Body rỗng hoàn toàn | 3ms | **PASS** |
| 31 | `products.api.test.js` | TC-P01: Lấy tất cả sản phẩm → 200, trả về mảng products không rỗng | 44ms | **PASS** |
| 32 | `products.api.test.js` | TC-P02: Lấy sản phẩm theo ID hợp lệ → 200, object đầy đủ trường | 5ms | **PASS** |
| 33 | `products.api.test.js` | TC-P03: ID không tồn tại → 404, "Không tìm thấy sản phẩm" | 3ms | **PASS** |
| 34 | `products.api.test.js` | DD-P01: Lấy sản phẩm sp-01 hợp lệ | 4ms | **PASS** |
| 35 | `products.api.test.js` | DD-P02: Lấy sản phẩm sp-02 hợp lệ | 4ms | **PASS** |
| 36 | `products.api.test.js` | DD-P03: Lấy sản phẩm sp-08 hợp lệ | 3ms | **PASS** |
| 37 | `products.api.test.js` | DD-P04: Tra cứu ID sản phẩm không tồn tại | 3ms | **PASS** |

## 3. Lỗi phát sinh

Không có lỗi phát sinh (0 Failed).