# 🧪 Môi trường Kiểm thử – NOIR ATELIER Shop

## Tổng quan

Môi trường kiểm thử được xây dựng theo yêu cầu trong 4 tài liệu (P1–P4):

| Tài liệu | Nội dung | Công cụ |
|----------|----------|---------|
| P1 | 100 ca Unit Test | Vitest + React Testing Library |
| P2 | Chiến lược Unit Test | Vitest + Coverage v8 |
| P3.2 | 100 ca Integration Test | Vitest Integration / Playwright |
| P4 | Công cụ kiểm thử tổng hợp | Vitest, JMeter, Selenium/Playwright, LambdaTest |

---

## ⚙️ Stack kiểm thử đã cài

| Package | Phiên bản | Vai trò |
|---------|-----------|---------|
| `vitest` | 2.x | Test runner (tương thích Vite 5.x) |
| `@vitest/coverage-v8` | 2.x | Đo coverage |
| `@testing-library/react` | latest | Test React components/hooks |
| `@testing-library/dom` | latest | DOM utilities cho RTL |
| `@testing-library/jest-dom` | 6.x | Matchers: toBeInTheDocument, toHaveTextContent... |
| `@testing-library/user-event` | latest | Mô phỏng tương tác người dùng |
| `msw` | 2.x | Mock Service Worker – mock API/fetch |
| `jsdom` | 24.x | Môi trường DOM giả lập cho test |

> **Node.js hiện tại**: v20.11.1 – tương thích với tất cả packages trên.

---

## 📁 Cấu trúc thư mục test

```
src/test/
├── setup.js                    # File setup toàn cục (import jest-dom)
├── unit/                       # Unit Tests (P1/P2)
│   ├── format.test.js          # UT01–UT04 (formatCurrency, truncateText)
│   ├── productService.test.js  # UT09–UT24 (getProductById, search, filter...)
│   └── CartContext.test.jsx    # UT31–UT47 (addToCart, removeFromCart, subtotal...)
├── integration/                # Integration Tests (P3.2) – sẽ thêm sau
└── e2e/                        # E2E Tests (Playwright) – sẽ thêm sau
```

---

## 🚀 Các lệnh chạy test

```bash
# Chạy toàn bộ test một lần
npm test

# Chạy ở chế độ watch (tự động re-run khi lưu file)
npm run test:watch

# Chỉ chạy Unit Tests
npm run test:unit

# Chỉ chạy Integration Tests (bao gồm kiểm thử đăng nhập đồng thời)
npm run test:integration

# Chạy kiểm thử tải (Load Test nhanh 20 users / 40 requests)
npm run test:load

# Chạy kiểm thử tải quy mô lớn (100 users đồng thời / 1.000 requests)
npm run test:load:1000

# Chạy kiểm thử tải với k6 (1.000 Virtual Users)
& "C:\Program Files\k6\k6.exe" run loadtest-login.js

# Chạy test + xuất báo cáo coverage
npm run test:coverage
```

---

## 📊 Báo cáo Coverage

Sau khi chạy `npm run test:coverage`, báo cáo được tạo tại:

```
coverage/
├── index.html     # Mở file này trong trình duyệt để xem báo cáo trực quan
├── lcov.info      # Dùng cho CI/CD (SonarQube, Codecov...)
└── coverage.json  # Dữ liệu thô JSON
```

**Ngưỡng coverage tối thiểu** (theo P1/P2):
- Statements: 70%
- Functions: 70%
- Branches: 60%
- Lines: 70%

---

## 📝 Quy ước viết test (AAA Pattern)

Mỗi test case phải có cấu trúc rõ ràng:

```js
it('UT31 – Tên test case', () => {
  // Arrange – chuẩn bị dữ liệu
  const product = { id: 'sp001', price: 500000, ... };

  // Act – thực hiện hành động
  addToCart(product, color, size, 1);

  // Assert – kiểm tra kết quả
  expect(cartItems).toHaveLength(1);
  expect(cartItems[0].quantity).toBe(1);
});
```

---

## ✅ Kết quả hiện tại (43 tests, 3 files)

```
✓ format.test.js        8 tests  (UT01–UT04)
✓ productService.test.js 18 tests (UT09–UT24)
✓ CartContext.test.jsx  17 tests  (UT31–UT47)
─────────────────────────────────────
  TOTAL: 43 PASSED / 43
```

---

## 🗺️ Roadmap thêm test

### Unit Tests còn lại (P1)
- [ ] `AuthContext.test.jsx` – UT51–UT70 (login, logout, session)
- [ ] `CheckoutPage.test.jsx` – UT71–UT86 (validation, calculateCheckoutTotal)
- [ ] `AdminPage.test.jsx` – UT87–UT95

### Integration Tests (P3.2)
Thêm vào `src/test/integration/`:
- [ ] `ITD01–ITD20.test.jsx` – Top-down integration
- [ ] `IBU01–IBU20.test.jsx` – Bottom-up integration
- [ ] `IRO01–IRO20.test.jsx` – Risk-oriented (Cart ↔ Inventory, Order ↔ Payment)
- [ ] `IFE01–IFE20.test.jsx` – Feature-oriented (Login → Cart → Checkout)

### E2E Tests (P4 – Playwright/Selenium)
- [ ] Cài Playwright: `npm install --save-dev @playwright/test`
- [ ] Chạy luồng: Login → Tìm sản phẩm → Thêm giỏ → Checkout → Payment

---

## ⚠️ Lưu ý

- Dự án dùng **Node.js v20.11.1** và **Vite 5.x** → cần dùng Vitest **2.x** (không dùng 5.x)
- Mock `localStorage` trong mỗi test file để đảm bảo isolation
- `productService.js` cần mock `../../data/products` và `../../data/categories` bằng `vi.mock()`
