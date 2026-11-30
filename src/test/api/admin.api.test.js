// @vitest-environment node
/**
 * ============================================================================
 * TC-ADMIN — Kiểm thử tự động API: Đăng nhập Admin & Quản lý sản phẩm (CRUD)
 * Endpoints:  POST   /api/admin/login
 *             POST   /api/admin/products
 *             PUT    /api/admin/products/:id
 *             DELETE /api/admin/products/:id
 * ============================================================================
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { apiRequest, getAdminToken, getAuthToken, expectErrorResponse } from './helpers.js';
import testData from './testData.json';

const ADMIN_LOGIN_PATH = '/api/admin/login';
const ADMIN_PRODUCTS_PATH = '/api/admin/products';

describe('Chức năng 3 — Quản lý sản phẩm Admin CRUD (/api/admin/*)', () => {
  let adminToken;
  let customerToken;
  let createdProductId;

  // ─── Setup: Lấy token admin và customer trước khi chạy test ────────────────
  beforeAll(async () => {
    const { email, password } = testData.login.adminCredentials;
    adminToken = await getAdminToken(email, password);

    const customerCreds = testData.login.validCredentials.input;
    customerToken = await getAuthToken(customerCreds.email, customerCreds.password);
  });

  // ─── Cleanup dự phòng nếu test tạo SP xong bị dừng giữa chừng ──────────────
  afterAll(async () => {
    if (createdProductId && adminToken) {
      await apiRequest('DELETE', `${ADMIN_PRODUCTS_PATH}/${createdProductId}`, {
        token: adminToken,
      });
    }
  });

  // ─── TC-A00: Kiểm thử đăng nhập Admin (Thành công & Thất bại) ─────────────
  it('TC-A00a: Đăng nhập Admin hợp lệ → 200, nhận token có role admin', async () => {
    const tc = testData.adminLogin.valid;
    const { status, data } = await apiRequest('POST', ADMIN_LOGIN_PATH, { body: tc.input });

    expect(status).toBe(tc.expectedStatus);
    expect(data.success).toBe(tc.expectedSuccess);
    expect(data.message).toContain(tc.expectedMessageContains);
    expect(typeof data.token).toBe('string');
    expect(data.token.length).toBeGreaterThan(10);
    expect(data.user.role).toBe(tc.expectedRole);
    expect(data.user).not.toHaveProperty('password');
  });

  it('TC-A00b: Tài khoản khách hàng đăng nhập cổng Admin → 403 NOT_ADMIN', async () => {
    const tc = testData.adminLogin.customerAccount;
    const result = await apiRequest('POST', ADMIN_LOGIN_PATH, { body: tc.input });

    expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
    expect(result.data.code).toBe(tc.expectedCode);
  });

  it('TC-A00c: Đăng nhập Admin sai mật khẩu → 400', async () => {
    const tc = testData.adminLogin.wrongPassword;
    const result = await apiRequest('POST', ADMIN_LOGIN_PATH, { body: tc.input });

    expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
  });

  // ─── TC-A01: Thêm sản phẩm với token admin ────────────────────────────────
  it('TC-A01: Thêm sản phẩm với token admin → 201, trả về product mới', async () => {
    const { status, data } = await apiRequest('POST', ADMIN_PRODUCTS_PATH, {
      body: testData.adminProducts.validProduct,
      token: adminToken,
    });

    expect(status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.product).toBeDefined();
    expect(data.product.name).toBe(testData.adminProducts.validProduct.name);
    expect(data.product.price).toBe(testData.adminProducts.validProduct.price);
    expect(data.product.id).toBeDefined();

    createdProductId = data.product.id;
  });

  // ─── TC-A02 (Data-driven): Thêm sản phẩm thiếu trường bắt buộc → 400 ──────
  testData.adminProducts.invalidPayloads.forEach((tc) => {
    it(`${tc.id}: ${tc.description}`, async () => {
      const result = await apiRequest('POST', ADMIN_PRODUCTS_PATH, {
        body: tc.body,
        token: adminToken,
      });
      expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
    });
  });

  // ─── TC-A03: Thêm sản phẩm không gửi token → 401 ─────────────────────────
  it('TC-A03: Thêm sản phẩm không gửi token → 401 Unauthorized', async () => {
    const err = testData.adminProducts.authErrors.missingToken;
    const result = await apiRequest('POST', ADMIN_PRODUCTS_PATH, {
      body: testData.adminProducts.validProduct,
    });
    expectErrorResponse(result, err.expectedStatus, err.expectedMessageContains);
  });

  // ─── TC-A04: Thêm sản phẩm với token khách hàng → 401 ────────────────────
  it('TC-A04: Thêm sản phẩm với token khách hàng → 401 (sai audience)', async () => {
    const err = testData.adminProducts.authErrors.wrongAudience;
    const result = await apiRequest('POST', ADMIN_PRODUCTS_PATH, {
      body: testData.adminProducts.validProduct,
      token: customerToken,
    });
    expectErrorResponse(result, err.expectedStatus, err.expectedMessageContains);
  });

  // ─── TC-A05: Cập nhật sản phẩm → 200 ──────────────────────────────────────
  it('TC-A05: Cập nhật sản phẩm → 200, product đã cập nhật', async () => {
    expect(createdProductId).toBeDefined();

    const { status, data } = await apiRequest('PUT', `${ADMIN_PRODUCTS_PATH}/${createdProductId}`, {
      body: testData.adminProducts.updateData,
      token: adminToken,
    });

    expect(status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.product).toBeDefined();
    expect(data.product.name).toBe(testData.adminProducts.updateData.name);
    expect(data.product.price).toBe(testData.adminProducts.updateData.price);
  });

  // ─── TC-A05b: Cập nhật sản phẩm không tồn tại → 404 ──────────────────────
  it('TC-A05b: Cập nhật sản phẩm không tồn tại → 404', async () => {
    const fakeId = testData.adminProducts.nonExistentId;
    const notFound = testData.adminProducts.notFoundResponse;
    const result = await apiRequest('PUT', `${ADMIN_PRODUCTS_PATH}/${fakeId}`, {
      body: testData.adminProducts.updateData,
      token: adminToken,
    });
    expectErrorResponse(result, notFound.expectedStatus, notFound.expectedMessageContains);
  });

  // ─── TC-A06: Xóa sản phẩm không tồn tại → 404 ────────────────────────────
  it('TC-A06: Xóa sản phẩm không tồn tại → 404', async () => {
    const fakeId = testData.adminProducts.nonExistentId;
    const notFound = testData.adminProducts.notFoundResponse;
    const result = await apiRequest('DELETE', `${ADMIN_PRODUCTS_PATH}/${fakeId}`, {
      token: adminToken,
    });
    expectErrorResponse(result, notFound.expectedStatus, notFound.expectedMessageContains);
  });

  // ─── TC-A07: Xóa sản phẩm đã tạo trong test → 200 ────────────────────────
  it('TC-A07: Xóa sản phẩm đã tạo bởi TC-A01 → 200', async () => {
    expect(createdProductId).toBeDefined();

    const { status, data } = await apiRequest('DELETE', `${ADMIN_PRODUCTS_PATH}/${createdProductId}`, {
      token: adminToken,
    });

    expect(status).toBe(200);
    expect(data.success).toBe(true);
    createdProductId = null;
  });
});
