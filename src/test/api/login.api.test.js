// @vitest-environment node
/**
 * ============================================================================
 * TC-LOGIN — Kiểm thử tự động API: Đăng nhập khách hàng
 * Endpoint: POST /api/auth/login
 * ============================================================================
 * Bao gồm:
 *  - TC-L01: Đăng nhập thành công (email + password hợp lệ)
 *  - TC-L02: Sai mật khẩu → 400
 *  - TC-L03: Email không tồn tại → 404
 *  - TC-L04: Thiếu trường (body rỗng) → 400
 *  - Data-driven testing: 6 bộ dữ liệu từ testData.json
 */

import { describe, it, expect } from 'vitest';
import { apiRequest, expectErrorResponse } from './helpers.js';
import testData from './testData.json';

const LOGIN_PATH = '/api/auth/login';

describe('Chức năng 1 — Đăng nhập khách hàng (POST /api/auth/login)', () => {
  // ─── TC-L01: Đăng nhập thành công ──────────────────────────────────────────
  it('TC-L01: Đăng nhập thành công với email và mật khẩu hợp lệ → 200, có token', async () => {
    const tc = testData.login.validCredentials;

    const { status, data } = await apiRequest('POST', LOGIN_PATH, {
      body: tc.input,
    });

    expect(status).toBe(tc.expectedStatus);
    expect(data.success).toBe(tc.expectedSuccess);
    expect(data.message).toContain(tc.expectedMessageContains);
    expect(data.token).toBeDefined();
    expect(typeof data.token).toBe('string');
    expect(data.token.length).toBeGreaterThan(10);
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe(tc.input.email);
    expect(data.user.role).toBe(tc.expectedRole);
    expect(data.user).not.toHaveProperty('password');
    expect(data.user).not.toHaveProperty('otpHash');
  });

  // ─── TC-L02: Sai mật khẩu ─────────────────────────────────────────────────
  it('TC-L02: Sai mật khẩu → 400, báo lỗi mật khẩu không chính xác', async () => {
    const tc = testData.login.wrongPassword;
    const result = await apiRequest('POST', LOGIN_PATH, { body: tc.input });
    expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
  });

  // ─── TC-L03: Email không tồn tại ──────────────────────────────────────────
  it('TC-L03: Email không tồn tại → 404, báo lỗi tài khoản không tồn tại', async () => {
    const tc = testData.login.nonExistentEmail;
    const result = await apiRequest('POST', LOGIN_PATH, { body: tc.input });
    expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
  });

  // ─── TC-L04: Body rỗng (thiếu trường) ─────────────────────────────────────
  it('TC-L04: Body rỗng → 400, báo lỗi thiếu email và mật khẩu', async () => {
    const tc = testData.login.emptyBody;
    const result = await apiRequest('POST', LOGIN_PATH, { body: tc.input });
    expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
  });

  // ─── DATA-DRIVEN: Kiểm thử nhiều bộ dữ liệu ──────────────────────────────
  describe('Data-driven Testing — Nhiều bộ dữ liệu đăng nhập', () => {
    const testCases = testData.login.datadriven;

    testCases.forEach((tc) => {
      it(`${tc.id}: ${tc.description}`, async () => {
        const result = await apiRequest('POST', LOGIN_PATH, {
          body: tc.input,
        });

        if (tc.expectedSuccess) {
          expect(result.status).toBe(tc.expectedStatus);
          expect(result.data.success).toBe(true);
          expect(result.data.message).toContain(tc.expectedMessageContains);
          expect(typeof result.data.token).toBe('string');
          expect(result.data.token.length).toBeGreaterThan(10);
          expect(result.data.user.email).toBe(tc.input.email);
          expect(result.data.user).not.toHaveProperty('password');
        } else {
          expectErrorResponse(result, tc.expectedStatus, tc.expectedMessageContains);
        }
      });
    });
  });
});
