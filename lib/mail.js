// ارسال ایمیل با nodemailer (اختیاری). تنظیم با متغیرهای محیطی: SMTP_URL، DIGEST_TO و اختیاری DIGEST_FROM
exports.configured = () => !!(process.env.SMTP_URL && process.env.DIGEST_TO);
exports.send = async (subject, text) => {
  let nm; try { nm = require('nodemailer'); } catch { throw new Error('بسته‌ی nodemailer نصب نیست (npm install nodemailer).'); }
  await nm.createTransport(process.env.SMTP_URL).sendMail({ from: process.env.DIGEST_FROM || process.env.DIGEST_TO, to: process.env.DIGEST_TO, subject, text });
};
