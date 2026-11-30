import bcrypt from 'bcryptjs';
import { OTP_TTL_MINUTES } from '../config/env.js';

export function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function hashOtp(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

export async function compareOtp(otp, otpHash) {
  if (!otp || !otpHash) return false;
  return bcrypt.compare(otp, otpHash);
}

export function otpExpiryDate(from = new Date()) {
  return new Date(from.getTime() + OTP_TTL_MINUTES * 60 * 1000);
}

export function secondsUntilResend(otpLastSentAt, cooldownSeconds) {
  if (!otpLastSentAt) return 0;
  const last = new Date(otpLastSentAt).getTime();
  if (Number.isNaN(last)) return 0;
  const elapsed = Math.floor((Date.now() - last) / 1000);
  return Math.max(0, cooldownSeconds - elapsed);
}
