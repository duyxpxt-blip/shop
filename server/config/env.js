import dotenv from 'dotenv';

dotenv.config();

export function getJwtSecret() {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret) {
    throw new Error(
      'Thiếu biến môi trường JWT_SECRET. Thêm JWT_SECRET vào file .env rồi khởi động lại server.'
    );
  }
  return secret;
}

export const JWT_AUDIENCE_CUSTOMER = 'customer';
export const JWT_AUDIENCE_ADMIN = 'admin';
export const OTP_TTL_MINUTES = Number(process.env.OTP_TTL_MINUTES) || 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const isProduction = process.env.NODE_ENV === 'production';
