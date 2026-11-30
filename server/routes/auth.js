import express from 'express';
import bcrypt from 'bcryptjs';
import { dbAdapter } from '../models/dbAdapter.js';
import { isProduction, JWT_AUDIENCE_CUSTOMER } from '../config/env.js';
import { signCustomerToken, toPublicUser, verifyToken } from '../utils/tokens.js';
import { issueAndSendOtp, verifyUserOtp } from '../services/otpService.js';

const router = express.Router();

function normalizeEmail(email) {
  return (email || '').trim().toLowerCase();
}

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, phone, address } = req.body || {};

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ họ tên, email và mật khẩu.',
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await dbAdapter.findUserByEmail(normalizedEmail);

    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email này đã được sử dụng trong hệ thống. Vui lòng đăng nhập hoặc dùng email khác.',
      });
    }

    let user = existingUser;
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      user = await dbAdapter.createUser({
        fullName,
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone || '',
        address: address || '',
        provider: 'local',
        role: 'customer',
        isVerified: false,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=121212&color=ffffff`,
      });
    }

    const otpResult = await issueAndSendOtp(user, { force: Boolean(existingUser) });

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      email: normalizedEmail,
      retryAfter: otpResult.retryAfter,
      message: otpResult.message || 'Đã tạo tài khoản. Vui lòng nhập mã OTP để hoàn tất xác thực email.',
    });
  } catch (error) {
    console.error('Lỗi đăng ký:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi tạo tài khoản.',
      error: error.message,
    });
  }
});

router.post('/verify-email', async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mã OTP.' });
    }

    const user = await dbAdapter.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Tài khoản không tồn tại.' });
    }
    if (user.isVerified) {
      return res.json({
        success: true,
        message: 'Email đã được xác thực. Quý khách có thể đăng nhập.',
        token: signCustomerToken(user),
        user: toPublicUser(user),
      });
    }

    const result = await verifyUserOtp(user, otp);
    if (!result.ok) {
      return res.status(result.status).json({
        success: false,
        code: result.code,
        message: result.message,
      });
    }

    return res.json({
      success: true,
      message: 'Xác thực email thành công!',
      token: signCustomerToken(result.user),
      user: toPublicUser(result.user),
    });
  } catch (error) {
    console.error('Lỗi xác thực email:', error);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xác thực email.' });
  }
});

router.post('/resend-otp', async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email.' });
    }

    const user = await dbAdapter.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Tài khoản không tồn tại.' });
    }
    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'Tài khoản đã được xác thực.' });
    }

    const otpResult = await issueAndSendOtp(user);
    if (!otpResult.sent) {
      return res.status(429).json({
        success: false,
        code: 'OTP_COOLDOWN',
        retryAfter: otpResult.retryAfter,
        message: otpResult.message,
      });
    }

    return res.json({
      success: true,
      retryAfter: otpResult.retryAfter,
      message: otpResult.message,
    });
  } catch (error) {
    console.error('Lỗi gửi lại OTP:', error);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi gửi lại OTP.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ email và mật khẩu.',
      });
    }

    const user = await dbAdapter.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `Tài khoản "${email}" không tồn tại trong hệ thống. Vui lòng kiểm tra lại email hoặc đăng ký tài khoản mới!`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu không chính xác. Vui lòng thử lại!',
      });
    }

    if (!user.isVerified) {
      const otpResult = await issueAndSendOtp(user);
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        email: user.email,
        retryAfter: otpResult.retryAfter,
        message: otpResult.sent
          ? 'Tài khoản chưa xác thực email. Đã gửi lại mã OTP, vui lòng kiểm tra hộp thư.'
          : 'Tài khoản chưa xác thực email. Vui lòng nhập mã OTP đã gửi trước đó hoặc đợi để gửi lại.',
      });
    }

    res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      token: signCustomerToken(user),
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Lỗi đăng nhập:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi đăng nhập.',
      error: error.message,
    });
  }
});

router.post('/verify-account', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin email cần xác thực.' });
    }

    const user = await dbAdapter.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        exists: false,
        message: 'Tài khoản không tồn tại trong cơ sở dữ liệu.',
      });
    }

    return res.json({
      success: true,
      exists: true,
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Lỗi xác thực tài khoản:', error);
    res.status(500).json({ success: false, message: 'Lỗi kiểm tra tài khoản.' });
  }
});

router.post('/social', async (req, res) => {
  if (isProduction) {
    return res.status(403).json({
      success: false,
      message: 'Đăng nhập mạng xã hội không khả dụng.',
    });
  }

  try {
    const { provider, name, email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu email. Route social chỉ dùng cho tài khoản MXH trong môi trường dev.',
      });
    }

    const userEmail = normalizeEmail(email);
    const existing = await dbAdapter.findUserByEmail(userEmail);

    if (existing && (existing.provider === 'local' || !existing.provider)) {
      return res.status(403).json({
        success: false,
        message: 'Không thể đăng nhập social cho tài khoản local.',
      });
    }

    let user = existing;
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const randomPassword = await bcrypt.hash(`social_${Date.now()}`, salt);
      user = await dbAdapter.createUser({
        fullName: name || `Quý khách ${provider}`,
        email: userEmail,
        password: randomPassword,
        provider: provider || 'google',
        role: 'customer',
        isVerified: true,
        avatar:
          provider === 'google'
            ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
            : 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
      });
    }

    res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      token: signCustomerToken(user),
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Lỗi đăng nhập mạng xã hội:', error);
    res.status(500).json({ success: false, message: 'Lỗi xử lý đăng nhập mạng xã hội.' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token, JWT_AUDIENCE_CUSTOMER);
    const user = await dbAdapter.findUserById(decoded.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại trong cơ sở dữ liệu.' });
    }

    res.json({
      success: true,
      user: toPublicUser(user),
    });
  } catch {
    res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
});

export default router;
