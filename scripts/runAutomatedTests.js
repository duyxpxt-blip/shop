import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { startIsolatedTestServer } from './testServerRunner.js';

const REPORTS_DIR = path.resolve('reports');
const JSON_REPORT_PATH = path.join(REPORTS_DIR, 'api-test-report.json');
const MD_REPORT_PATH = path.join(REPORTS_DIR, 'api-test-report.md');
const HTML_REPORT_PATH = path.join(REPORTS_DIR, 'html', 'index.html');

function generateMarkdownReport(jsonPath, mdPath, htmlPath) {
  if (!fs.existsSync(jsonPath)) return;
  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

  const total = raw.numTotalTests ?? 0;
  const passed = raw.numPassedTests ?? 0;
  const failed = raw.numFailedTests ?? 0;
  const pending = raw.numPendingTests ?? 0;
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';
  const suites = raw.testResults || [];
  const passedFiles = suites.filter((s) => s.status === 'passed').length;
  const failedFiles = suites.length - passedFiles;
  const durationMs = suites.reduce(
    (sum, s) => sum + Math.max(0, (s.endTime ?? 0) - (s.startTime ?? 0)),
    0
  );

  const lines = [
    '# BÁO CÁO KẾT QUẢ KIỂM THỬ TỰ ĐỘNG API',
    '',
    `- **Thời điểm thực thi:** ${new Date(raw.startTime || Date.now()).toISOString()}`,
    `- **Tổng số File kiểm thử:** ${suites.length} (${passedFiles} Passed, ${failedFiles} Failed)`,
    `- **Tổng số Test Cases:** ${total}`,
    `- **Thành công (Passed):** ${passed} (${passRate}%)`,
    `- **Thất bại (Failed):** ${failed}`,
    `- **Bỏ qua (Pending/Skipped):** ${pending}`,
    `- **Tổng thời gian thực thi:** ${(durationMs / 1000).toFixed(2)}s`,
    `- **Báo cáo HTML trực quan:** \`${path.relative(process.cwd(), htmlPath).replace(/\\/g, '/')}\``,
    '',
    '## 1. Tổng hợp theo từng File kiểm thử',
    '',
    '| File kiểm thử | Tổng ca | Thành công | Thất bại | Trạng thái |',
    '|---|:---:|:---:|:---:|:---:|',
  ];

  const allCases = [];
  const failures = [];

  for (const suite of suites) {
    const fileName = path.relative(process.cwd(), suite.name).replace(/\\/g, '/');
    const assertions = suite.assertionResults || [];
    const suitePassed = assertions.filter((a) => a.status === 'passed').length;
    const suiteFailed = assertions.filter((a) => a.status === 'failed').length;
    const statusLabel = suite.status === 'passed' ? 'PASS' : 'FAIL';

    lines.push(`| \`${fileName}\` | ${assertions.length} | ${suitePassed} | ${suiteFailed} | **${statusLabel}** |`);

    for (const a of assertions) {
      allCases.push({
        file: path.basename(fileName),
        title: a.title,
        status: a.status === 'passed' ? 'PASS' : a.status === 'failed' ? 'FAIL' : 'SKIP',
        duration: typeof a.duration === 'number' ? `${a.duration.toFixed(0)}ms` : '-',
      });

      if (a.status === 'failed') {
        failures.push({
          file: fileName,
          title: a.fullName || a.title,
          errors: a.failureMessages || [],
        });
      }
    }
  }

  lines.push(
    '',
    '## 2. Chi tiết từng kịch bản kiểm thử',
    '',
    '| STT | File | Kịch bản kiểm thử | Thời gian | Trạng thái |',
    '|:---:|---|---|---:|:---:|'
  );

  allCases.forEach((c, idx) => {
    const safeTitle = c.title.replace(/\|/g, '\\|');
    lines.push(`| ${idx + 1} | \`${c.file}\` | ${safeTitle} | ${c.duration} | **${c.status}** |`);
  });

  lines.push('', '## 3. Lỗi phát sinh', '');
  if (failures.length === 0) {
    lines.push('Không có lỗi phát sinh (0 Failed).');
  } else {
    for (const f of failures) {
      lines.push(`- **${f.file} — ${f.title}**:`);
      lines.push('```');
      lines.push(f.errors.join('\n'));
      lines.push('```');
    }
  }

  fs.writeFileSync(mdPath, lines.join('\n'), 'utf-8');
}

function runVitest(baseUrl) {
  return new Promise((resolve) => {
    const vitestProcess = spawn(
      process.execPath,
      [
        'node_modules/vitest/vitest.mjs',
        'run',
        'src/test/api',
        '--no-file-parallelism',
        '--reporter=verbose',
        '--reporter=json',
        '--reporter=html',
        `--outputFile.json=${JSON_REPORT_PATH}`,
        `--outputFile.html=${HTML_REPORT_PATH}`,
      ],
      {
        stdio: 'inherit',
        env: { ...process.env, TEST_BASE_URL: baseUrl },
      }
    );

    vitestProcess.on('close', (code) => resolve(code ?? 1));
  });
}

async function run() {
  console.log('===========================================================');
  console.log('🚀 KHỞI ĐỘNG HỆ THỐNG KIỂM THỬ TỰ ĐỘNG NOIR ATELIER (VITEST)');
  console.log('===========================================================\n');

  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }

  const preferredPort = Number(process.env.TEST_API_PORT) || 5055;
  let serverHandle = null;

  try {
    console.log('1. Đang khởi chạy Server Backend kiểm thử (Mock DB File)...');
    serverHandle = await startIsolatedTestServer(preferredPort);
    console.log(`✅ Server Backend đã sẵn sàng tại ${serverHandle.baseUrl}\n`);

    console.log('2. Bắt đầu thực thi kịch bản kiểm thử tự động (Vitest)...');
    console.log('-----------------------------------------------------------');

    const exitCode = await runVitest(serverHandle.baseUrl);
    generateMarkdownReport(JSON_REPORT_PATH, MD_REPORT_PATH, HTML_REPORT_PATH);

    console.log('\n-----------------------------------------------------------');
    console.log(`3. Đã hoàn tất kiểm thử. Mã kết thúc: ${exitCode}`);
    console.log(`4. Đã xuất báo cáo JSON: ${JSON_REPORT_PATH}`);
    console.log(`5. Đã xuất báo cáo Markdown: ${MD_REPORT_PATH}`);
    console.log(`6. Đã xuất báo cáo HTML: ${HTML_REPORT_PATH}`);
    console.log('7. Đang tắt server kiểm thử và khôi phục dữ liệu catalog.json...');

    serverHandle.cleanup();
    process.exit(exitCode);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    if (serverHandle) serverHandle.cleanup();
    process.exit(1);
  }
}

run();
