import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';

const CATALOG_PATH = path.resolve('server/data/catalog.json');

function getAvailablePort(preferredPort = 5055) {
  return new Promise((resolve) => {
    const tester = net.createServer();
    tester.once('error', () => {
      const fallback = net.createServer();
      fallback.listen(0, '127.0.0.1', () => {
        const { port } = fallback.address();
        fallback.close(() => resolve(port));
      });
    });
    tester.listen(preferredPort, '127.0.0.1', () => {
      tester.close(() => resolve(preferredPort));
    });
  });
}

function checkServerReady(port, serverProcess, getLogs, maxRetries = 40) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let retries = 0;
    let timer = null;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      reject(err);
    };

    const onEarlyExit = (code) => {
      const logs = getLogs().trim();
      fail(
        new Error(
          `Server kiểm thử thoát sớm với mã ${code}.${logs ? `\nChi tiết log:\n${logs}` : ''}`
        )
      );
    };

    serverProcess.once('exit', onEarlyExit);

    const probe = () => {
      if (settled) return;
      const req = http.get(`http://127.0.0.1:${port}/api/health`, (res) => {
        res.resume();
        if (!settled) {
          settled = true;
          serverProcess.removeListener('exit', onEarlyExit);
          resolve(true);
        }
      });
      req.on('error', () => {
        retries++;
        if (retries >= maxRetries) {
          serverProcess.removeListener('exit', onEarlyExit);
          const logs = getLogs().trim();
          fail(
            new Error(
              `Server không phản hồi tại cổng ${port} sau thời gian chờ.${logs ? `\nChi tiết log:\n${logs}` : ''}`
            )
          );
        } else {
          timer = setTimeout(probe, 500);
        }
      });
    };

    probe();
  });
}

/**
 * Khởi chạy server backend cô lập ở chế độ Mock DB File để chạy test tự động,
 * đồng thời sao lưu và khôi phục server/data/catalog.json khi kết thúc.
 */
export async function startIsolatedTestServer(preferredPort = 5055) {
  const catalogBackup = fs.existsSync(CATALOG_PATH) ? fs.readFileSync(CATALOG_PATH, 'utf-8') : null;
  const testPort = await getAvailablePort(preferredPort);
  const baseUrl = `http://127.0.0.1:${testPort}`;

  const serverLogs = [];
  const serverProcess = spawn(process.execPath, ['server/server.js'], {
    env: {
      ...process.env,
      DISABLE_MONGODB: 'true',
      MONGODB_URI: '',
      PORT: String(testPort),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  serverProcess.stdout.on('data', (chunk) => serverLogs.push(chunk.toString()));
  serverProcess.stderr.on('data', (chunk) => serverLogs.push(chunk.toString()));

  const cleanup = () => {
    if (!serverProcess.killed) {
      serverProcess.kill();
    }
    if (catalogBackup !== null) {
      fs.writeFileSync(CATALOG_PATH, catalogBackup, 'utf-8');
    }
  };

  try {
    await checkServerReady(testPort, serverProcess, () => serverLogs.join(''));
    return { baseUrl, port: testPort, cleanup };
  } catch (err) {
    cleanup();
    throw err;
  }
}
