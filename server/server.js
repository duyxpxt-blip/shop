import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getJwtSecret, isProduction } from './config/env.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import adminRoutes from './routes/admin.js';
import { dbAdapter } from './models/dbAdapter.js';

getJwtSecret();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = (process.env.MONGODB_URI || '').trim();
const DISABLE_MONGODB = process.env.DISABLE_MONGODB === 'true';

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

if (DISABLE_MONGODB || !MONGODB_URI || MONGODB_URI.includes('<db_username>')) {
  console.warn('⚠️ Chế độ DB file cục bộ: Server dùng server/data/users.json.');
} else {
  mongoose
    .connect(MONGODB_URI)
    .then(async () => {
      console.log('✅ Đã kết nối thành công đến MongoDB Atlas (Database: noir_shop)!');
      await dbAdapter.migrateExistingUsers();
    })
    .catch((err) => {
      console.error('❌ Kết nối MongoDB Atlas thất bại:', err.message);
    });
}

if (isProduction) {
  const dist = path.join(__dirname, '../dist');
  app.use(express.static(dist));
  app.get('/admin', (req, res) => {
    res.sendFile(path.join(dist, 'admin.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 NOIR ATELIER Backend API đang chạy tại http://localhost:${PORT}`);
});
