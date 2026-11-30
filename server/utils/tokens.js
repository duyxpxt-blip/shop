import jwt from 'jsonwebtoken';
import { getJwtSecret, JWT_AUDIENCE_CUSTOMER, JWT_AUDIENCE_ADMIN } from '../config/env.js';

export function getUserId(user) {
  if (!user) return null;
  if (user._id) return user._id.toString();
  return user.id || null;
}

export function toPublicUser(user) {
  const id = getUserId(user);
  return {
    id,
    name: user.fullName,
    email: user.email,
    role: user.role || 'customer',
    phone: user.phone || '',
    address: user.address || '',
    avatar: user.avatar,
    provider: user.provider,
    isVerified: Boolean(user.isVerified),
  };
}

export function signCustomerToken(user) {
  return jwt.sign(
    {
      id: getUserId(user),
      email: user.email,
      role: user.role || 'customer',
    },
    getJwtSecret(),
    { expiresIn: '30d', audience: JWT_AUDIENCE_CUSTOMER }
  );
}

export function signAdminToken(user) {
  return jwt.sign(
    {
      id: getUserId(user),
      email: user.email,
      role: user.role || 'admin',
    },
    getJwtSecret(),
    { expiresIn: '8h', audience: JWT_AUDIENCE_ADMIN }
  );
}

export function verifyToken(token, audience) {
  return jwt.verify(token, getJwtSecret(), { audience });
}
