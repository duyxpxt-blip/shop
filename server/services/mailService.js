import nodemailer from 'nodemailer';
import { isProduction, OTP_TTL_MINUTES } from '../config/env.js';

export function isSmtpConfigured() {
  const user = (process.env.MAIL_USER || '').trim();
  const pass = (process.env.MAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  return Boolean(user && pass);
}

function buildOtpHtml(otp) {
  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; background:#111111; color:#f5f5f0; padding:32px;">
      <div style="max-width:520px; margin:0 auto; background:#1a1a1a; border:1px solid #2a2a2a; padding:32px; border-radius:12px;">
        <p style="letter-spacing:0.28em; font-size:11px; color:#c4c4c4; text-transform:uppercase; margin:0 0 8px;">NOIR ATELIER</p>
        <h1 style="font-size:22px; font-weight:400; margin:0 0 16px; color:#ffffff;">Xác thực email đăng ký</h1>
        <p style="font-family:'Segoe UI', Arial, sans-serif; font-size:14px; line-height:1.6; color:#d6d3d1;">
          Cảm ơn quý khách đã tạo tài khoản tại NOIR ATELIER. Vui lòng nhập mã OTP dưới đây để hoàn tất xác thực email.
        </p>
        <div style="text-align:center; margin:28px 0;">
          <span style="font-family:'Courier New', monospace; font-size:36px; font-weight:bold; letter-spacing:0.35em; background:#000000; color:#ffffff; border:1px solid #444444; padding:14px 28px; border-radius:8px; display:inline-block;">
            ${otp}
          </span>
        </div>
        <p style="font-family:'Segoe UI', Arial, sans-serif; font-size:13px; color:#a3a3a3;">
          Mã có hiệu lực trong <strong>${OTP_TTL_MINUTES} phút</strong>. Tuyệt đối không chia sẻ mã này với bất kỳ ai để bảo vệ tài khoản.
        </p>
        <p style="font-family:'Segoe UI', Arial, sans-serif; font-size:12px; color:#737373; margin-top:28px; border-top:1px solid #2a2a2a; pt:16px;">
          Nếu quý khách không thực hiện đăng ký tài khoản tại NOIR ATELIER, vui lòng bỏ qua email này.
        </p>
      </div>
    </div>
  `;
}

export async function sendOtpEmail(to, otp) {
  const user = (process.env.MAIL_USER || '').trim();
  const pass = (process.env.MAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  if (!user || !pass) {
    if (isProduction) {
      throw new Error('SMTP chưa được cấu hình trên môi trường production.');
    }
    console.log('\n============================================================');
    console.log(`⚠️  [DEV CHƯA CẤU HÌNH GMAIL .env]`);
    console.log(`🔑 Mã OTP xác thực cho ${to}: >>> ${otp} <<<`);
    console.log(`👉 Để gửi mail thật: điền MAIL_USER & MAIL_APP_PASSWORD vào file .env`);
    console.log('============================================================\n');
    return { delivered: false, devLogged: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM || `NOIR ATELIER <${user}>`,
      to,
      subject: `[NOIR ATELIER] Mã xác thực email của bạn: ${otp}`,
      text: `Mã OTP xác thực tài khoản NOIR ATELIER của quý khách là ${otp}. Mã có hiệu lực trong ${OTP_TTL_MINUTES} phút.`,
      html: buildOtpHtml(otp),
    });

    console.log(`📧 [SMTP GMAIL THÀNH CÔNG] Đã gửi mã OTP tới ${to}`);
    return { delivered: true, devLogged: false };
  } catch (error) {
    console.error(`\n❌ [SMTP GMAIL LỖI] Không thể gửi email tới ${to}:`, error.message);
    if (!isProduction) {
      console.log('============================================================');
      console.log(`🔑 [DEV FALLBACK OTP] Mã xác thực thay thế cho ${to}: >>> ${otp} <<<`);
      console.log('============================================================\n');
      return { delivered: false, devLogged: true, error: error.message };
    }
    throw error;
  }
}
