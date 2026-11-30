import http from 'k6/http';
import { check, sleep } from 'k6';

// Cấu hình k6 kiểm thử phát hiện lỗi (Defect & SLA Failure)
export const options = {
  stages: [
    { duration: '10s', target: 200 },
    { duration: '20s', target: 1000 },
    { duration: '20s', target: 1000 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    // Ngưỡng SLA tiêu chuẩn: Nếu quá 5% lỗi hoặc thời gian > 2.5s thì k6 BÁO ĐỎ (FAIL)
    http_req_failed: ['rate<0.05'],    // Kỳ vọng tỷ lệ lỗi < 5% (Thực tế sẽ bị FAIL đỏ)
    http_req_duration: ['p(95)<2500'], // Kỳ vọng 95% request < 2.5s (Thực tế tải 1000 sẽ bị FAIL đỏ)
  },
};

const URL = 'http://localhost:5000/api/auth/login';

// Danh sách hỗn hợp: Ca đúng xen kẽ các ca sai để phát hiện lỗi
const ACCOUNTS = [
  { email: 'khachhang@noir.vn', password: '123456' },
  { email: 'khachhang@noir.vn', password: 'wrong_password_999' }, // Cố tình sai pass
  { email: 'unknown_hacker@noir.vn', password: '123' },           // Cố tình tài khoản lạ
  { email: 'admin@noir.vn', password: '123456' },
  { email: "' OR '1'='1", password: 'admin' },                    // Cố tình injection
];

export default function () {
  const account = ACCOUNTS[Math.floor(Math.random() * ACCOUNTS.length)];

  const payload = JSON.stringify({
    email: account.email,
    password: account.password,
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
  };

  const res = http.post(URL, payload, params);

  // Kiểm tra điều kiện chất lượng
  check(res, {
    'đăng nhập thành công (HTTP 200)': (r) => r.status === 200,
    'phản hồi nhanh đạt chuẩn SLA (< 2.5s)': (r) => r.timings.duration < 2500,
  });

  sleep(1);
}
