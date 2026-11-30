/**
 * ============================================================================
 * helpers.js — Hàm tiện ích dùng chung cho các kịch bản kiểm thử API
 * ============================================================================
 * Mục đích: Tái sử dụng các hàm gọi API và assertion, giảm trùng lặp mã nguồn.
 */

import { expect } from 'vitest';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:5000';

/**
 * Gửi HTTP request đến server và trả về { status, data }
 * @param {string} method  - HTTP method (GET, POST, PUT, DELETE)
 * @param {string} path    - Đường dẫn API (vd: /api/auth/login)
 * @param {object} [options] - { body, token }
 */
export async function apiRequest(method, path, options = {}) {
  const { body, token } = options;
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = { method, headers };
  if (body !== undefined) {
    fetchOptions.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, fetchOptions);
  const data = await response.json();
  return { status: response.status, data };
}

/**
 * Đăng nhập khách hàng và lấy JWT token
 * @param {string} email
 * @param {string} password
 * @returns {Promise<string>} JWT token
 */
export async function getAuthToken(email, password) {
  const { status, data } = await apiRequest('POST', '/api/auth/login', {
    body: { email, password },
  });
  if (status !== 200 || !data?.token) {
    throw new Error(`Không lấy được customer token (HTTP ${status}): ${data?.message || 'Unknown error'}`);
  }
  return data.token;
}

/**
 * Đăng nhập admin và lấy admin JWT token
 * @param {string} email
 * @param {string} password
 * @returns {Promise<string>} Admin JWT token
 */
export async function getAdminToken(email, password) {
  const { status, data } = await apiRequest('POST', '/api/admin/login', {
    body: { email, password },
  });
  if (status !== 200 || !data?.token) {
    throw new Error(`Không lấy được admin token (HTTP ${status}): ${data?.message || 'Unknown error'}`);
  }
  return data.token;
}

/**
 * Hàm assertion dùng chung cho các ca kiểm thử lỗi (Negative Testing)
 * @param {{ status: number, data: object }} result
 * @param {number} expectedStatus
 * @param {string} [expectedMessageSubstring]
 */
export function expectErrorResponse(result, expectedStatus, expectedMessageSubstring) {
  expect(result.status).toBe(expectedStatus);
  expect(result.data.success).toBe(false);
  expect(result.data.token).toBeUndefined();
  if (expectedMessageSubstring) {
    expect(result.data.message).toContain(expectedMessageSubstring);
  }
}

export { BASE_URL };
