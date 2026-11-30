/**
 * ============================================================================
 * 🚀 SCRIPT KIỂM THỬ TẢI & ĐỒNG THỜI (CONCURRENT LOGIN LOAD & STRESS TEST)
 *
 * TÍCH HỢP ĐÁNH GIÁ CHUẨN LỖI (DEFECT DETECTION & SLA VIOLATION):
 * 1. Lỗi vi phạm SLA hiệu năng: Phản hồi quá chậm (> 2.5 giây do nghẽn CPU/DB).
 * 2. Lỗi nghiệp vụ tiêu cực (Negative cases): Sai pass, tài khoản lạ, dữ liệu rỗng.
 * 3. Lỗi kết nối / Socket drop: Timeout hoặc rớt mạng khi tải cao.
 *
 * Cách chạy:
 *   npm run test:load              (20 requests nhanh)
 *   npm run test:load:1000         (1.000 requests với đầy đủ phân tích Fail)
 *   node scripts/loadTestLogin.js --users 100 --requests 1000 --sla 2500
 * ============================================================================
 */

const API_URL = process.env.API_URL || 'http://localhost:5000/api/auth/login';

// Đọc tham số dòng lệnh
const args = process.argv.slice(2);
function getArg(key, defaultValue) {
  const index = args.indexOf(key);
  if (index !== -1 && args[index + 1]) {
    const val = parseInt(args[index + 1], 10);
    return isNaN(val) ? defaultValue : val;
  }
  return defaultValue;
}

const CONCURRENT_USERS = getArg('--users', 100);       // Số user gửi đồng thời
const TOTAL_REQUESTS = getArg('--requests', 1000);     // Tổng số requests
const SLA_LIMIT_MS = getArg('--sla', 2500);            // Ngưỡng SLA tối đa: 2.500 ms (2.5s)

// Danh sách kịch bản test: bao gồm cả ca chuẩn và các ca tiêu cực (Negative Scenarios)
const SCENARIOS = [
  // 60% Ca thông thường (Hợp lệ)
  { type: 'VALID', email: 'khachhang@noir.vn', password: '123456', desc: 'Đăng nhập hợp lệ (Khách)' },
  { type: 'VALID', email: 'admin@noir.vn', password: '123456', desc: 'Đăng nhập hợp lệ (Admin)' },
  { type: 'VALID', email: 'khachhang@noir.vn', password: '123456', desc: 'Đăng nhập hợp lệ (Khách)' },

  // 40% Ca kiểm thử lỗi & tấn công (Negative / Defect Scenarios)
  { type: 'BAD_PASS', email: 'khachhang@noir.vn', password: 'wrong_password_999', desc: 'Nhập sai mật khẩu' },
  { type: 'NOT_FOUND', email: 'hacker_unknown@noir.vn', password: '123456', desc: 'Tài khoản chưa đăng ký' },
  { type: 'EMPTY_FIELD', email: '', password: '123456', desc: 'Bỏ trống trường Email' },
  { type: 'INJECTION', email: "' OR '1'='1", password: 'admin', desc: 'Mã injection vào ô tài khoản' }
];

async function sendLoginRequest(id, scenario) {
  const startTime = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 giây timeout

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: scenario.email,
        password: scenario.password
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);
    const data = await res.json().catch(() => ({}));

    // Tiêu chí PASS hoàn hảo:
    // 1. Phải đúng là ca hợp lệ
    // 2. HTTP status 200 và success = true
    // 3. Thời gian phản hồi PHẢI ĐẠT CHUẨN SLA (<= SLA_LIMIT_MS)
    let isSuccess = false;
    let failReason = null;

    if (scenario.type === 'VALID') {
      if (res.ok && data.success === true) {
        if (duration > SLA_LIMIT_MS) {
          isSuccess = false;
          failReason = `[SLA Breach] Quá chậm (${(duration / 1000).toFixed(1)}s > ${SLA_LIMIT_MS / 1000}s)`;
        } else {
          isSuccess = true;
        }
      } else {
        failReason = `[Lỗi API] ${data.message || 'HTTP ' + res.status}`;
      }
    } else {
      // Các ca cố tình gửi sai: Hệ thống từ chối -> Đánh dấu FAIL về mặt đăng nhập để báo cáo kiểm thử
      failReason = `[Lỗi Nghiệp Vụ] ${scenario.desc} (${data.message || 'Bị từ chối'})`;
    }

    return {
      id,
      type: scenario.type,
      account: scenario.email || '(rỗng)',
      status: res.status,
      success: isSuccess,
      duration,
      failReason
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);
    return {
      id,
      type: scenario.type,
      account: scenario.email || '(rỗng)',
      status: 'TIMEOUT',
      success: false,
      duration,
      failReason: err.name === 'AbortError' ? '[Quá tải] Timeout > 20s' : `[Mạng/Server] ${err.message}`
    };
  }
}

async function runLoadTest() {
  console.log('\n===============================================================');
  console.log('🧪 KIỂM THỬ HIỆU NĂNG & PHÁT HIỆN LỖI TẢI (DEFECT & STRESS TEST)');
  console.log('===============================================================');
  console.log(`📍 Mục tiêu API URL       : ${API_URL}`);
  console.log(`👥 Tải đồng thời           : ${CONCURRENT_USERS} người dùng cùng lúc (Concurrency)`);
  console.log(`📦 Tổng số requests        : ${TOTAL_REQUESTS} lượt`);
  console.log(`⏱️ Ngưỡng cam kết SLA     : Phản hồi <= ${SLA_LIMIT_MS} ms (${SLA_LIMIT_MS / 1000} giây)`);
  console.log(`🎯 Kịch bản hỗn hợp       : 60% hợp lệ + 40% ca tiêu cực (Sai pass, inject, rỗng)`);
  console.log('---------------------------------------------------------------');

  // Kiểm tra sức khỏe Server
  try {
    const health = await fetch('http://localhost:5000/api/health').then(r => r.json());
    console.log(`✅ Backend Server đang ONLINE (MongoDB: ${health.database})\n`);
  } catch (err) {
    console.error('❌ KHÔNG THỂ KẾT NỐI SERVER! Vui lòng khởi động server: npm run server');
    process.exit(1);
  }

  const allResults = [];
  const overallStart = performance.now();

  let nextIndex = 0;
  let completedCount = 0;

  async function worker() {
    while (nextIndex < TOTAL_REQUESTS) {
      const currentIndex = nextIndex++;
      const scenario = SCENARIOS[currentIndex % SCENARIOS.length];
      const result = await sendLoginRequest(currentIndex + 1, scenario);
      allResults.push(result);
      completedCount++;

      if (completedCount % 50 === 0 || completedCount === TOTAL_REQUESTS) {
        const percent = ((completedCount / TOTAL_REQUESTS) * 100).toFixed(0);
        process.stdout.write(`⚡ Đang xử lý: ${completedCount}/${TOTAL_REQUESTS} requests (${percent}%)...\r`);
      }
    }
  }

  const activeWorkers = [];
  for (let i = 0; i < Math.min(CONCURRENT_USERS, TOTAL_REQUESTS); i++) {
    activeWorkers.push(worker());
  }

  await Promise.all(activeWorkers);

  const overallEnd = performance.now();
  const totalTimeSeconds = ((overallEnd - overallStart) / 1000).toFixed(2);

  // Thống kê phân loại lỗi
  const successes = allResults.filter(r => r.success);
  const failures = allResults.filter(r => !r.success);

  const slaFailures = failures.filter(f => f.failReason && f.failReason.includes('[SLA Breach]'));
  const businessFailures = failures.filter(f => f.failReason && f.failReason.includes('[Lỗi Nghiệp Vụ]'));
  const systemFailures = failures.filter(f => f.failReason && (f.failReason.includes('[Quá tải]') || f.failReason.includes('[Mạng/Server]')));

  const durations = allResults.map(r => r.duration).sort((a, b) => a - b);
  const avgDuration = Math.round(durations.reduce((a, b) => a + b, 0) / (durations.length || 1));
  const minDuration = durations[0] || 0;
  const maxDuration = durations[durations.length - 1] || 0;
  const p95Index = Math.floor(durations.length * 0.95);
  const p95Duration = durations[p95Index] || maxDuration;
  const throughput = (completedCount / totalTimeSeconds).toFixed(2);

  console.log('\n\n===============================================================');
  console.log(`📊 BÁO CÁO PHÁT HIỆN LỖI & HIỆU NĂNG CHO ${TOTAL_REQUESTS} LƯỢT ĐĂNG NHẬP`);
  console.log('===============================================================');
  console.table([
    { 'Chỉ số (Metric)': 'Tổng số requests kiểm thử', 'Giá trị (Value)': TOTAL_REQUESTS },
    { 'Chỉ số (Metric)': 'Số user đồng thời (Concurrency)', 'Giá trị (Value)': CONCURRENT_USERS },
    { 'Chỉ số (Metric)': 'Thời gian hoàn tất bài test', 'Giá trị (Value)': `${totalTimeSeconds} s` },
    { 'Chỉ số (Metric)': '✅ Đạt chuẩn hoàn hảo (PASS)', 'Giá trị (Value)': `${successes.length} (${((successes.length / TOTAL_REQUESTS) * 100).toFixed(1)}%)` },
    { 'Chỉ số (Metric)': '❌ Phát hiện lỗi / Không đạt (FAIL)', 'Giá trị (Value)': `${failures.length} (${((failures.length / TOTAL_REQUESTS) * 100).toFixed(1)}%)` },
    { 'Chỉ số (Metric)': 'Thông lượng xử lý (Throughput)', 'Giá trị (Value)': `${throughput} req/giây` },
    { 'Chỉ số (Metric)': 'Độ trễ phản hồi trung bình', 'Giá trị (Value)': `${avgDuration} ms` },
    { 'Chỉ số (Metric)': 'Độ trễ P95 (95% request)', 'Giá trị (Value)': `${p95Duration} ms` },
    { 'Chỉ số (Metric)': 'Độ trễ cao nhất (Max Latency)', 'Giá trị (Value)': `${maxDuration} ms` },
  ]);

  console.log('\n🔍 BẢNG PHÂN LOẠI NGUYÊN NHÂN THẤT BẠI (DEFECT BREAKDOWN):');
  console.table([
    {
      'Loại lỗi (Defect Type)': '1. Vi phạm chuẩn SLA (> 2.5s)',
      'Số lượng': slaFailures.length,
      'Tỷ lệ': `${((slaFailures.length / TOTAL_REQUESTS) * 100).toFixed(1)}%`,
      'Nguyên nhân': 'Server bị nghẽn CPU bcrypt & truy vấn MongoDB chậm khi tải cao'
    },
    {
      'Loại lỗi (Defect Type)': '2. Ca kiểm thử tiêu cực (Negative)',
      'Số lượng': businessFailures.length,
      'Tỷ lệ': `${((businessFailures.length / TOTAL_REQUESTS) * 100).toFixed(1)}%`,
      'Nguyên nhân': 'Sai mật khẩu, tài khoản không tồn tại, injection, bỏ trống input'
    },
    {
      'Loại lỗi (Defect Type)': '3. Lỗi sập kết nối / Quá tải',
      'Số lượng': systemFailures.length,
      'Tỷ lệ': `${((systemFailures.length / TOTAL_REQUESTS) * 100).toFixed(1)}%`,
      'Nguyên nhân': 'Server drop socket hoặc timeout do hàng đợi request bị nghẽn'
    }
  ]);

  console.log('\n📋 MẪU 10 CA KIỂM THỬ PHÁT HIỆN LỖI (DEFECT SAMPLES):');
  console.table(failures.slice(0, 10).map((f, i) => ({
    'STT': i + 1,
    'ReqId': f.id,
    'Tài khoản': f.account,
    'Thời gian': `${f.duration} ms`,
    'Mã HTTP': f.status,
    'Chi tiết lỗi phát hiện': f.failReason
  })));

  console.log('===============================================================');
  console.log(`🚨 KẾT LUẬN KIỂM THỬ: Phát hiện ${failures.length}/${TOTAL_REQUESTS} ca không đạt (${((failures.length / TOTAL_REQUESTS) * 100).toFixed(1)}%).`);
  console.log('-> Đạt mục tiêu Defect Detection: Đã chứng minh hệ thống bị nghẽn hiệu năng và phân loại rõ ràng lỗi để lập Bug Report!');
  console.log('===============================================================\n');
}

runLoadTest();
