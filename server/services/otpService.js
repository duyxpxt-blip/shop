import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_MINUTES,
} from '../config/env.js';
import { dbAdapter } from '../models/dbAdapter.js';
import { generateOtp, hashOtp, compareOtp, otpExpiryDate, secondsUntilResend } from '../utils/otp.js';
import { sendOtpEmail } from './mailService.js';

const EMPTY_OTP = {
  otpHash: null,
  otpExpiresAt: null,
  otpAttempts: 0,
};

export async function issueAndSendOtp(user, { force = false } = {}) {
  const wait = secondsUntilResend(user.otpLastSentAt, OTP_RESEND_COOLDOWN_SECONDS);
  if (!force && wait > 0) {
    return {
      sent: false,
      retryAfter: wait,
      message: `Vui lòng đợi ${wait} giây trước khi gửi lại mã OTP.`,
    };
  }

  const otp = generateOtp();
  const otpHash = await hashOtp(otp);
  const updated = await dbAdapter.updateUser(user, {
    otpHash,
    otpExpiresAt: otpExpiryDate(),
    otpAttempts: 0,
    otpLastSentAt: new Date().toISOString(),
  });

  const mailResult = await sendOtpEmail(user.email, otp);

  let message = `Đã gửi mã xác thực tới ${user.email}. Mã có hiệu lực trong ${OTP_TTL_MINUTES} phút.`;
  if (mailResult.devLogged) {
    message = mailResult.error
      ? `Không thể gửi Gmail (${mailResult.error}). Mã OTP test đã được in tại Terminal server.`
      : `Hệ thống chưa cấu hình Gmail trong .env. Vui lòng xem mã OTP tại cửa sổ Terminal (Console) của server để test.`;
  }

  return {
    sent: true,
    retryAfter: OTP_RESEND_COOLDOWN_SECONDS,
    user: updated,
    delivered: mailResult.delivered,
    devLogged: mailResult.devLogged,
    message,
  };
}

export async function verifyUserOtp(user, otp) {
  if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
    return { ok: false, status: 400, message: 'Mã OTP phải gồm đúng 6 chữ số.' };
  }

  if (Number(user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      status: 429,
      code: 'OTP_LOCKED',
      message: 'Bạn đã nhập sai quá 5 lần. Vui lòng gửi lại mã OTP mới.',
    };
  }

  if (!user.otpHash || !user.otpExpiresAt) {
    return { ok: false, status: 400, message: 'Chưa có mã OTP. Vui lòng gửi lại mã.' };
  }

  if (new Date(user.otpExpiresAt).getTime() < Date.now()) {
    await dbAdapter.updateUser(user, EMPTY_OTP);
    return { ok: false, status: 400, code: 'OTP_EXPIRED', message: 'Mã OTP đã hết hạn. Vui lòng gửi lại mã mới.' };
  }

  const match = await compareOtp(String(otp).trim(), user.otpHash);
  if (!match) {
    const attempts = Number(user.otpAttempts || 0) + 1;
    await dbAdapter.updateUser(user, { otpAttempts: attempts });
    if (attempts >= OTP_MAX_ATTEMPTS) {
      return {
        ok: false,
        status: 429,
        code: 'OTP_LOCKED',
        message: 'Bạn đã nhập sai quá 5 lần. Vui lòng gửi lại mã OTP mới.',
      };
    }
    return {
      ok: false,
      status: 400,
      code: 'OTP_INVALID',
      message: `Mã OTP không đúng. Còn ${OTP_MAX_ATTEMPTS - attempts} lần thử.`,
    };
  }

  const verified = await dbAdapter.updateUser(user, {
    isVerified: true,
    ...EMPTY_OTP,
    otpLastSentAt: null,
  });

  return { ok: true, user: verified };
}
