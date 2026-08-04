import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendOtpEmail(to: string, code: string) {
  await transporter.sendMail({
    from: `"Tăm Cay Timmy" <${process.env.GMAIL_USER}>`,
    to,
    subject: `${code} là mã xác thực Tăm Cay Timmy của bạn`,
    text: `Mã xác thực (OTP) của bạn là: ${code}\nMã có hiệu lực trong 5 phút. Không chia sẻ mã này cho bất kỳ ai.`,
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:0 auto;padding:24px;border-radius:16px;background:#fff8f5;border:1px solid #f0e2d3">
        <h2 style="color:#c9601a;margin:0 0 8px">Tăm Cay Timmy 🐑</h2>
        <p style="color:#4a342a;font-size:15px">Mã xác thực của bạn là:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#c9601a;background:#fff;border-radius:12px;padding:16px;text-align:center;margin:16px 0">${code}</div>
        <p style="color:#8a7a6d;font-size:13px">Mã có hiệu lực trong 5 phút. Không chia sẻ mã này cho bất kỳ ai, kể cả nhân viên Tăm Cay Timmy.</p>
      </div>
    `,
  });
}
