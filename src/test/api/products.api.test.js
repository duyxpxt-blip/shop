// @vitest-environment node
/**
 * ============================================================================
 * TC-PRODUCTS — Kiểm thử tự động API: Lấy danh sách & Chi tiết sản phẩm
 * Endpoints:  GET /api/products
 *             GET /api/products/:id
 * ============================================================================
 * Bao gồm:
 *  - TC-P01: Lấy tất cả sản phẩm → 200, mảng không rỗng
 *  - TC-P02: Lấy sản phẩm theo ID hợp lệ → 200, có đủ trường
 *  - TC-P03: ID không tồn tại → 404
 *  - Data-driven testing: Nhiều mã sản phẩm từ testData.json
 */

import { describe, it, expect } from 'vitest';
import { apiRequest, expectErrorResponse } from './helpers.js';
import testData from './testData.json';

describe('Chức năng 2 — Lấy danh sách & Chi tiết sản phẩm (GET /api/products)', () => {
  // ─── TC-P01: Lấy tất cả sản phẩm ─────────────────────────────────────────
  it('TC-P01: Lấy tất cả sản phẩm → 200, trả về mảng products không rỗng', async () => {
    const { status, data } = await apiRequest('GET', '/api/products');

    expect(status).toBe(200);
    expect(data.success).toBe(true);
    expect(Array.isArray(data.products)).toBe(true);
    expect(data.products.length).toBeGreaterThan(0);
  });

  // ─── TC-P02: Lấy sản phẩm theo ID hợp lệ ─────────────────────────────────
  it('TC-P02: Lấy sản phẩm theo ID hợp lệ → 200, object đầy đủ trường', async () => {
    const validId = testData.products.validProductId;
    const { status, data } = await apiRequest('GET', `/api/products/${validId}`);

    expect(status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.product).toBeDefined();

    const expectedFields = testData.products.expectedFields;
    expectedFields.forEach((field) => {
      expect(data.product).toHaveProperty(field);
    });

    expect(data.product.id).toBe(validId);
    expect(typeof data.product.name).toBe('string');
    expect(typeof data.product.price).toBe('number');
    expect(data.product.price).toBeGreaterThan(0);
  });

  // ─── TC-P03: ID không tồn tại ─────────────────────────────────────────────
  it('TC-P03: ID không tồn tại → 404, "Không tìm thấy sản phẩm"', async () => {
    const invalid = testData.products.invalidProduct;
    const result = await apiRequest('GET', `/api/products/${invalid.id}`);

    expectErrorResponse(result, invalid.expectedStatus, invalid.expectedMessageContains);
  });

  // ─── DATA-DRIVEN: Kiểm thử nhiều ID sản phẩm ──────────────────────────────
  describe('Data-driven Testing — Tra cứu nhiều mã sản phẩm', () => {
    testData.products.datadriven.forEach((tc) => {
      it(`${tc.id}: ${tc.description}`, async () => {
        const result = await apiRequest('GET', `/api/products/${tc.productId}`);

        if (tc.expectedSuccess) {
          expect(result.status).toBe(tc.expectedStatus);
          expect(result.data.success).toBe(true);
          expect(result.data.product.id).toBe(tc.productId);
          testData.products.expectedFields.forEach((field) => {
            expect(result.data.product).toHaveProperty(field);
          });
        } else {
          expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
        }
      });
    });
  });
});
