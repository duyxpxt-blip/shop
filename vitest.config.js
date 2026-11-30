import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Môi trường giả lập DOM (cần cho React Testing Library)
    environment: 'jsdom',

    // Setup file chạy trước mỗi test (import jest-dom matchers)
    setupFiles: ['./src/test/setup.js'],

    // Glob patterns để tìm test files
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],

    // Cho phép import JSON
    deps: {
      interopDefault: true,
    },

    // Loại trừ thư mục không cần test
    exclude: ['node_modules', 'dist', 'src/test/e2e/**'],

    // Cho phép dùng describe/it/expect toàn cục (không cần import)
    globals: true,

    // Cấu hình coverage
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json'],
      reportsDirectory: './coverage',
      // Chỉ đo coverage trên các file đã có test (đối tượng kiểm thử TX1)
      include: [
        'src/utils/cartManager.js',
      ],
      exclude: [
        'src/main.jsx',
        'src/App.jsx',
        'src/test/**',
        'node_modules',
        '**/*.config.{js,ts}',
      ],
      // Thresholds: bật lại khi đã viết đủ test
      // thresholds: {
      //   statements: 70,
      //   functions: 70,
      //   branches: 60,
      //   lines: 70,
      // },
    },
  },
});
