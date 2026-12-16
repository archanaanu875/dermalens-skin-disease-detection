import nodemailer from 'nodemailer';

/**
 * Send password reset notification ticket email to archanaanu875@gmail.com (or ADMIN_RESET_EMAIL).
 * Never crashes the API if SMTP credentials are not yet configured locally.
 */
export async function sendPasswordResetNotification({ name, email, requestId }) {
  const adminEmail = process.env.ADMIN_RESET_EMAIL || 'archanaanu875@gmail.com';
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn(
      `[Mailer] SMTP not configured. PasswordResetRequest ${requestId} for ${email} saved in DB for ${adminEmail}.`
    );
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"DermaLens Support" <${SMTP_USER}>`,
    to: adminEmail,
    subject: `Password Reset Request — ${name} (${email})`,
    text: [
      'A user submitted a password reset request on DermaLens:',
      '',
      `Request ID: ${requestId}`,
      `Name: ${name}`,
      `Email: ${email}`,
      '',
      'Please review and resolve this ticket in the Admin Dashboard.',
    ].join('\n'),
  });

  return { sent: true };
}
