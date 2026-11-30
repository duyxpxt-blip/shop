import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { startIsolatedTestServer } from './testServerRunner.js';

const NEWMAN_BIN = path.resolve('node_modules/newman/bin/newman.js');
const NEWMAN_REPORTS_DIR = path.resolve('reports/newman');
const ENV_PATH = path.resolve('postman/NOIR_ATELIER_Localhost.postman_environment.json');

const SUITES = [
  {
    name: 'API Automated Tests (31 requests)',
    collection: path.resolve('postman/NOIR_ATELIER_API_Tests.postman_collection.json'),
    jsonReport: path.join(NEWMAN_REPORTS_DIR, 'api-tests-report.json'),
    htmlReport: path.join(NEWMAN_REPORTS_DIR, 'api-tests-report.html'),
  },
  {
    name: 'Data-driven Login (6 iterations)',
    collection: path.resolve('postman/NOIR_ATELIER_Login_DataDriven.postman_collection.json'),
    dataFile: path.resolve('postman/login-datadriven.json'),
    jsonReport: path.join(NEWMAN_REPORTS_DIR, 'datadriven-report.json'),
    htmlReport: path.join(NEWMAN_REPORTS_DIR, 'datadriven-report.html'),
  },
];

function runNewmanSuite(suite, baseUrl) {
  return new Promise((resolve) => {
    const args = [
      NEWMAN_BIN,
      'run',
      suite.collection,
      '-e',
      ENV_PATH,
      '--env-var',
      `baseUrl=${baseUrl}`,
      '-r',
      'cli,json,htmlextra',
      '--reporter-json-export',
      suite.jsonReport,
      '--reporter-htmlextra-export',
      suite.htmlReport,
    ];

    if (suite.dataFile) {
      args.push('-d', suite.dataFile);
    }

    const child = spawn(process.execPath, args, { stdio: 'inherit' });
    child.on('close', (code) => resolve(code ?? 1));
  });
}

function writeSummaryMarkdown(results) {
  const lines = [
    '# BÁO CÁO KẾT QUẢ KIỂM THỬ POSTMAN / NEWMAN',
    '',
    `- **Thời điểm thực thi:** ${new Date().toISOString()}`,
    '',
    '| Bộ Collection | Iterations | Requests | Assertions | Thất bại | Trạng thái | Báo cáo HTML |',
    '|---|:---:|:---:|:---:|:---:|:---:|---|',
  ];

  let totalAssertions = 0;
  let totalFailures = 0;

  for (const r of results) {
    if (!fs.existsSync(r.jsonReport)) continue;
    const raw = JSON.parse(fs.readFileSync(r.jsonReport, 'utf-8'));
    const stats = raw.run?.stats || {};
    const iterations = stats.iterations?.total ?? 0;
    const requests = stats.requests?.total ?? 0;
    const assertions = stats.assertions?.total ?? 0;
    const failed = stats.assertions?.failed ?? 0;
    totalAssertions += assertions;
    totalFailures += failed;

    const status = r.exitCode === 0 && failed === 0 ? 'PASS' : 'FAIL';
    const relHtml = path.relative(process.cwd(), r.htmlReport).replace(/\\/g, '/');
    lines.push(`| ${r.name} | ${iterations} | ${requests} | ${assertions} | ${failed} | **${status}** | \`${relHtml}\` |`);
  }

  lines.push(
    '',
    `- **Tổng số Assertions:** ${totalAssertions}`,
    `- **Thất bại:** ${totalFailures}`,
  );

  const summaryPath = path.join(NEWMAN_REPORTS_DIR, 'newman-summary.md');
  fs.writeFileSync(summaryPath, lines.join('\n'), 'utf-8');
  return summaryPath;
}

async function run() {
  console.log('===========================================================');
  console.log('🚀 CHẠY BỘ KIỂM THỬ POSTMAN COLLECTION BẰNG NEWMAN CLI');
  console.log('===========================================================\n');

  if (!fs.existsSync(NEWMAN_BIN)) {
    console.error('❌ Chưa cài đặt newman. Hãy chạy: npm install --save-dev newman newman-reporter-htmlextra');
    process.exit(1);
  }

  if (!fs.existsSync(NEWMAN_REPORTS_DIR)) {
    fs.mkdirSync(NEWMAN_REPORTS_DIR, { recursive: true });
  }

  const preferredPort = Number(process.env.TEST_POSTMAN_PORT) || 5056;
  let serverHandle = null;

  try {
    console.log('1. Đang khởi chạy Server Backend kiểm thử (Mock DB File)...');
    serverHandle = await startIsolatedTestServer(preferredPort);
    console.log(`✅ Server Backend đã sẵn sàng tại ${serverHandle.baseUrl}\n`);

    const results = [];
    let finalExitCode = 0;

    for (const suite of SUITES) {
      console.log(`▶ Đang chạy: ${suite.name}...`);
      const exitCode = await runNewmanSuite(suite, serverHandle.baseUrl);
      if (exitCode !== 0) finalExitCode = exitCode;
      results.push({ ...suite, exitCode });
    }

    const summaryPath = writeSummaryMarkdown(results);

    console.log('\n-----------------------------------------------------------');
    console.log(`✅ Hoàn tất Newman CLI. Mã kết thúc: ${finalExitCode}`);
    console.log(`📄 Báo cáo tổng hợp: ${summaryPath}`);
    console.log(`🌐 Báo cáo HTML 1: ${SUITES[0].htmlReport}`);
    console.log(`🌐 Báo cáo HTML 2: ${SUITES[1].htmlReport}`);

    serverHandle.cleanup();
    process.exit(finalExitCode);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    if (serverHandle) serverHandle.cleanup();
    process.exit(1);
  }
}

run();
