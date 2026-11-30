// @vitest-environment node
/**
 * ============================================================================
 * TC-CHAIN — Kiểm thử chuỗi nghiệp vụ (Business Flow Chain Test)
 * ============================================================================
 * Mô tả: Kiểm thử theo chuỗi 7 API liên tiếp, mô phỏng luồng nghiệp vụ
 *   thực tế của Admin và xác nhận trên API công khai của Khách hàng:
 *
 *   1. Admin đăng nhập → lấy token
 *   2. Admin thêm sản phẩm mới → lấy ID
 *   3. Xác nhận sản phẩm xuất hiện trong danh sách và chi tiết công khai
 *   4. Admin cập nhật sản phẩm
 *   5. Xác nhận thông tin đã cập nhật qua API công khai
 *   6. Admin xóa sản phẩm
 *   7. Xác nhận sản phẩm không còn tồn tại (404)
 */

import { describe, it, expect, afterAll } from 'vitest';
import { apiRequest, expectErrorResponse } from './helpers.js';
import testData from './testData.json';

describe('Chuỗi nghiệp vụ — Admin CRUD → Xác nhận qua API công khai', () => {
  let adminToken;
  let newProductId;

  afterAll(async () => {
    if (adminToken && newProductId) {
      await apiRequest('DELETE', `/api/admin/products/${newProductId}`, { token: adminToken });
    }
  });

  // ─── Bước 1: Admin đăng nhập ──────────────────────────────────────────────
  it('Bước 1: Admin đăng nhập thành công → nhận token', async () => {
    const tc = testData.adminLogin.valid;
    const { status, data } = await apiRequest('POST', '/api/admin/login', {
      body: tc.input,
    });

    expect(status).toBe(tc.expectedStatus);
    expect(data.success).toBe(true);
    expect(data.token).toBeDefined();
    expect(typeof data.token).toBe('string');
    expect(data.token.length).toBeGreaterThan(10);
    expect(data.user.role).toBe(tc.expectedRole);

    adminToken = data.token;
  });

  // ─── Bước 2: Admin thêm sản phẩm mới ─────────────────────────────────────
  it('Bước 2: Admin thêm sản phẩm mới → 201, nhận product ID', async () => {
    expect(adminToken).toBeDefined();

    const { status, data } = await apiRequest('POST', '/api/admin/products', {
      body: testData.businessFlow.createProduct,
      token: adminToken,
    });

    expect(status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.product.id).toBeDefined();

    newProductId = data.product.id;
  });

  // ─── Bước 3: Xác nhận SP mới xuất hiện trong danh sách công khai ─────────
  it('Bước 3: Sản phẩm mới xuất hiện trong GET /api/products và GET /api/products/:id', async () => {
    expect(newProductId).toBeDefined();

    const listRes = await apiRequest('GET', '/api/products');
    expect(listRes.status).toBe(200);
    expect(listRes.data.success).toBe(true);
    expect(listRes.data.products.some((p) => p.id === newProductId)).toBe(true);

    const detailRes = await apiRequest('GET', `/api/products/${newProductId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.data.success).toBe(true);
    expect(detailRes.data.product.name).toBe(testData.businessFlow.createProduct.name);
    expect(detailRes.data.product.price).toBe(testData.businessFlow.createProduct.price);
  });

  // ─── Bước 4: Admin cập nhật sản phẩm ──────────────────────────────────────
  it('Bước 4: Admin cập nhật giá sản phẩm → 200', async () => {
    expect(adminToken).toBeDefined();
    expect(newProductId).toBeDefined();

    const { status, data } = await apiRequest('PUT', `/api/admin/products/${newProductId}`, {
      body: testData.businessFlow.updateProduct,
      token: adminToken,
    });

    expect(status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.product.name).toBe(testData.businessFlow.updateProduct.name);
    expect(data.product.price).toBe(testData.businessFlow.updateProduct.price);
  });

  // ─── Bước 5: Xác nhận cập nhật qua API công khai ──────────────────────────
  it('Bước 5: Xác nhận giá đã cập nhật qua GET /api/products/:id', async () => {
    expect(newProductId).toBeDefined();

    const { status, data } = await apiRequest('GET', `/api/products/${newProductId}`);

    expect(status).toBe(200);
    expect(data.product.name).toBe(testData.businessFlow.updateProduct.name);
    expect(data.product.price).toBe(testData.businessFlow.updateProduct.price);
  });

  // ─── Bước 6: Admin xóa sản phẩm ───────────────────────────────────────────
  it('Bước 6: Admin xóa sản phẩm → 200', async () => {
    expect(adminToken).toBeDefined();
    expect(newProductId).toBeDefined();

    const { status, data } = await apiRequest('DELETE', `/api/admin/products/${newProductId}`, {
      token: adminToken,
    });

    expect(status).toBe(200);
    expect(data.success).toBe(true);
  });

  // ─── Bước 7: Xác nhận SP đã bị xóa ───────────────────────────────────────
  it('Bước 7: Sản phẩm đã xóa → GET trả về 404', async () => {
    expect(newProductId).toBeDefined();

    const result = await apiRequest('GET', `/api/products/${newProductId}`);
    const check = testData.businessFlow.deletedCheck;

    expectErrorResponse(result, check.expectedStatus, check.expectedMessageContains);
    newProductId = null;
  });
});
