import express from 'express';
import bcrypt from 'bcryptjs';
import { dbAdapter } from '../models/dbAdapter.js';
import { productAdapter } from '../models/productAdapter.js';
import { requireAuthAdmin, requireAdmin } from '../middleware/auth.js';
import { signAdminToken, toPublicUser } from '../utils/tokens.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu quản trị.' });
    }

    const user = await dbAdapter.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Tài khoản không tồn tại.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu không chính xác.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        code: 'NOT_ADMIN',
        message: 'Tài khoản khách không được truy cập cổng quản trị.',
      });
    }

    return res.json({
      success: true,
      message: 'Đăng nhập quản trị thành công.',
      token: signAdminToken(user),
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Lỗi đăng nhập admin:', error);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đăng nhập quản trị.' });
  }
});

router.get('/me', requireAuthAdmin, requireAdmin, (req, res) => {
  res.json({ success: true, user: toPublicUser(req.user) });
});

router.get('/products', requireAuthAdmin, requireAdmin, (req, res) => {
  res.json({ success: true, products: productAdapter.list() });
});

router.post('/products', requireAuthAdmin, requireAdmin, (req, res) => {
  if (!req.body?.name || !req.body?.price) {
    return res.status(400).json({ success: false, message: 'Thiếu tên hoặc giá sản phẩm.' });
  }
  const product = productAdapter.create(req.body);
  res.status(201).json({ success: true, product });
});

router.put('/products/:id', requireAuthAdmin, requireAdmin, (req, res) => {
  const product = productAdapter.update(req.params.id, req.body || {});
  if (!product) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
  }
  res.json({ success: true, product });
});

router.delete('/products/:id', requireAuthAdmin, requireAdmin, (req, res) => {
  const ok = productAdapter.remove(req.params.id);
  if (!ok) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
  }
  res.json({ success: true });
});

export default router;
