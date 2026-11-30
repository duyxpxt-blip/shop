import { dbAdapter } from '../models/dbAdapter.js';
import { JWT_AUDIENCE_ADMIN, JWT_AUDIENCE_CUSTOMER } from '../config/env.js';
import { verifyToken } from '../utils/tokens.js';

function bearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1];
}

function requireAuth(audience) {
  return async (req, res, next) => {
    try {
      const token = bearerToken(req);
      if (!token) {
        return res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
      }
      const decoded = verifyToken(token, audience);
      const user = await dbAdapter.findUserById(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Phiên đăng nhập không còn hợp lệ.' });
      }
      req.auth = decoded;
      req.user = user;
      next();
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ hoặc không đúng cổng (khách/admin).',
      });
    }
  };
}

export const requireCustomer = requireAuth(JWT_AUDIENCE_CUSTOMER);
export const requireAuthAdmin = requireAuth(JWT_AUDIENCE_ADMIN);

export function requireAdmin(req, res, next) {
  const role = req.user?.role;
  if (role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Yêu cầu quyền quản trị viên.' });
  }
  next();
}
