import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { sendEmail } from '../utils/sendEmail.ts';
import generateCode from '../utils/otp.ts';
import { config } from '../config/app.config.ts';
import cron from 'node-cron';

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Shared branding helpers
// ---------------------------------------------------------------------------
const FRONTEND_URL  = process.env.FRONTEND_URL || config.app.url;
const BRAND_NAME    = config.app.name;
const BRAND_RED     = '#DC2626';
const BRAND_DARK    = '#991B1B';
const SUPPORT_EMAIL = config.smtp.fromAddress;

/** Inline base64 logo so it renders in all email clients (no external URL needed). */
const LOGO_DATA_URI = (() => {
  try {
    const logoPath = path.resolve(__dirname, '../../../frontend2/public/logo.png');
    const buffer = fs.readFileSync(logoPath);
    return `data:image/png;base64,${buffer.toString('base64')}`;
  } catch {
    return ''; // falls back to alt text if file not found
  }
})();

/** Wraps any email body section in the shared outer chrome (header + footer). */
const baseTemplate = (bodyHtml: string): string => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background-color: #F3F4F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827; }
    a { color: ${BRAND_RED}; }
    @media only screen and (max-width: 600px) {
      .wrapper { padding: 16px !important; }
      .card    { padding: 28px 20px !important; }
    }
  </style>
</head>
<body>
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#F3F4F6; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:580px;" cellpadding="0" cellspacing="0" role="presentation">

          <!-- ── HEADER ───────────────────────────────────────────── -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <img src="${LOGO_DATA_URI}" alt="${BRAND_NAME}" height="44" style="display:block; height:44px; max-width:180px; object-fit:contain;" />
            </td>
          </tr>

          <!-- ── CARD ─────────────────────────────────────────────── -->
          <tr>
            <td class="card" style="background:#ffffff; border-radius:16px; padding:40px 36px; box-shadow:0 4px 24px rgba(0,0,0,0.07);">
              ${bodyHtml}
            </td>
          </tr>

          <!-- ── FOOTER ────────────────────────────────────────────── -->
          <tr>
            <td style="padding:28px 0 0; text-align:center; color:#9CA3AF; font-size:12px; line-height:1.6;">
              <p>© ${new Date().getFullYear()} ${BRAND_NAME}. All rights reserved.</p>
              <p style="margin-top:6px;">
                Questions? Email us at
                <a href="mailto:${SUPPORT_EMAIL}" style="color:#9CA3AF;">${SUPPORT_EMAIL}</a>
              </p>
              <p style="margin-top:6px;">
                <a href="${FRONTEND_URL}" style="color:#9CA3AF; text-decoration:none;">Visit ${BRAND_NAME}</a>
                &nbsp;·&nbsp;
                <a href="mailto:unsubscribe@researo.com?subject=Unsubscribe" style="color:#9CA3AF; text-decoration:none;">Unsubscribe</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

// ---------------------------------------------------------------------------
// Send OTP verification email
// ---------------------------------------------------------------------------
export const sendVerificationEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Delete any existing entry for this email (allows resend)
    const existingEntry = await prisma.emailVerification.findUnique({ where: { email } });
    if (existingEntry) {
      await prisma.emailVerification.delete({ where: { email } });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + config.otp.expiryMs);
    const expiryMinutes = Math.round(config.otp.expiryMs / 60000);

    const html = baseTemplate(`
      <!-- Icon -->
      <div style="text-align:center; margin-bottom:28px;">
        <div style="display:inline-flex; align-items:center; justify-content:center; width:60px; height:60px; background:#FEF2F2; border-radius:50%;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4ZM20 8L12 13L4 8V6L12 11L20 6V8Z" fill="${BRAND_RED}"/>
          </svg>
        </div>
      </div>

      <!-- Heading -->
      <h1 style="text-align:center; font-size:22px; font-weight:700; color:#111827; margin-bottom:8px;">
        Verify your email address
      </h1>
      <p style="text-align:center; color:#6B7280; font-size:15px; line-height:1.6; margin-bottom:32px;">
        Enter the code below in the ${BRAND_NAME} app to confirm your email address and complete your sign-up.
      </p>

      <!-- OTP Code -->
      <div style="background:#FEF2F2; border:2px solid #FECACA; border-radius:12px; padding:28px 20px; text-align:center; margin-bottom:28px;">
        <p style="font-size:12px; font-weight:600; letter-spacing:0.08em; color:#9CA3AF; text-transform:uppercase; margin-bottom:12px;">Your verification code</p>
        <div style="font-size:42px; font-weight:800; letter-spacing:12px; color:${BRAND_RED}; font-variant-numeric:tabular-nums;">
          ${code}
        </div>
        <p style="font-size:13px; color:#6B7280; margin-top:14px;">
          Expires in <strong style="color:#374151;">${expiryMinutes} minutes</strong>
        </p>
      </div>

      <!-- Divider -->
      <hr style="border:none; border-top:1px solid #F3F4F6; margin:0 0 24px;" />

      <!-- Security notice -->
      <div style="display:flex; gap:12px; align-items:flex-start;">
        <div style="flex-shrink:0; width:36px; height:36px; background:#F9FAFB; border-radius:8px; display:flex; align-items:center; justify-content:center;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1ZM12 11.99H19C18.47 16.11 15.72 19.78 12 20.93V12H5V6.3L12 3.19V11.99Z" fill="#6B7280"/>
          </svg>
        </div>
        <p style="font-size:13px; color:#6B7280; line-height:1.6; margin:0;">
          <strong style="color:#374151;">Didn't request this?</strong><br/>
          You can safely ignore this email. Someone may have entered your email address by mistake. Your account is secure.
        </p>
      </div>
    `);

    await sendEmail({ to: email, subject: `Your ${config.app.name} verification code`, html });

    await prisma.emailVerification.create({
      data: { email, code, expiresAt },
    });

    res.status(200).json({ message: 'Verification email sent successfully' });
  } catch (error) {
    console.error('Error sending verification email:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// ---------------------------------------------------------------------------
// Validate OTP and return a short-lived "verified email" token
// ---------------------------------------------------------------------------
export const validateCode = async (req: Request, res: Response) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required' });
    }

    const entry = await prisma.emailVerification.findUnique({ where: { email } });

    if (!entry) {
      return res.status(400).json({ error: 'No verification code found. Please request a new one.' });
    }

    // Check expiry
    if (new Date() > entry.expiresAt) {
      await prisma.emailVerification.delete({ where: { email } });
      return res.status(400).json({ error: 'Code has expired. Please request a new one.' });
    }

    // Wrong code — do NOT delete, allow the user to retry
    if (entry.code !== code) {
      return res.status(400).json({ error: 'Invalid code. Please try again.' });
    }

    // OTP is correct — delete it so it can't be reused
    await prisma.emailVerification.delete({ where: { email } });

    // Issue a short-lived token that proves this email was verified.
    // The signup endpoint will require this token.
    const verifiedToken = jwt.sign(
      { email, verified: true },
      config.jwt.verifiedEmailSecret,
      { expiresIn: config.jwt.verifiedEmailExpiresIn } as any
    );

    return res.status(200).json({
      message: 'Email verified successfully',
      verifiedToken,
    });
  } catch (error) {
    console.error('Error validating code:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// ---------------------------------------------------------------------------
// Cleanup expired OTP entries (called by cron / manually)
// ---------------------------------------------------------------------------
export const cleanupExpiredVerifications = async () => {
  try {
    await prisma.emailVerification.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  } catch (error) {
    console.error('Error cleaning up expired verifications:', error);
  }
};

// ---------------------------------------------------------------------------
// Welcome email (called after successful signup)
// ---------------------------------------------------------------------------
export const sendWelcomeEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const html = baseTemplate(`
      <!-- Hero banner -->
      <div style="background:linear-gradient(135deg, ${BRAND_RED} 0%, ${BRAND_DARK} 100%); border-radius:12px; padding:36px 28px; text-align:center; margin-bottom:32px;">
        <div style="font-size:36px; margin-bottom:10px;">🎉</div>
        <h1 style="color:#ffffff; font-size:24px; font-weight:800; margin-bottom:8px; line-height:1.3;">
          Welcome to ${BRAND_NAME}!
        </h1>
        <p style="color:rgba(255,255,255,0.85); font-size:15px; line-height:1.6; margin:0;">
          Your account is ready. Let's get you started.
        </p>
      </div>

      <!-- Intro -->
      <p style="font-size:15px; color:#374151; line-height:1.7; margin-bottom:28px;">
        Hi there — welcome aboard! We're excited to have you join <strong>${BRAND_NAME}</strong>, the platform where students, professors, and industry partners come together to collaborate, innovate, and grow.
      </p>

      <!-- Feature highlights -->
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
        <tr>
          <td style="padding:14px; background:#F9FAFB; border-radius:10px; margin-bottom:10px; border-left:4px solid ${BRAND_RED}; display:block; margin-bottom:10px;">
            <p style="font-size:14px; font-weight:600; color:#111827; margin:0 0 4px;">🔗 Connect &amp; Network</p>
            <p style="font-size:13px; color:#6B7280; margin:0; line-height:1.5;">Discover and connect with researchers, professors, and industry professionals worldwide.</p>
          </td>
        </tr>
        <tr><td style="height:10px;"></td></tr>
        <tr>
          <td style="padding:14px; background:#F9FAFB; border-radius:10px; border-left:4px solid ${BRAND_RED}; display:block;">
            <p style="font-size:14px; font-weight:600; color:#111827; margin:0 0 4px;">🚀 Join Projects</p>
            <p style="font-size:13px; color:#6B7280; margin:0; line-height:1.5;">Browse open research and industry projects, apply to collaborate, and build your portfolio.</p>
          </td>
        </tr>
        <tr><td style="height:10px;"></td></tr>
        <tr>
          <td style="padding:14px; background:#F9FAFB; border-radius:10px; border-left:4px solid ${BRAND_RED}; display:block;">
            <p style="font-size:14px; font-weight:600; color:#111827; margin:0 0 4px;">💬 Discuss &amp; Share</p>
            <p style="font-size:13px; color:#6B7280; margin:0; line-height:1.5;">Post ideas, join discussions, and share your work with a global research community.</p>
          </td>
        </tr>
      </table>

      <!-- CTA button -->
      <div style="text-align:center; margin-bottom:32px;">
        <a href="${FRONTEND_URL}"
           style="display:inline-block; background:${BRAND_RED}; color:#ffffff; text-decoration:none; font-size:15px; font-weight:700; padding:14px 36px; border-radius:10px; letter-spacing:0.02em;">
          Go to your dashboard →
        </a>
      </div>

      <!-- Divider -->
      <hr style="border:none; border-top:1px solid #F3F4F6; margin:0 0 24px;" />

      <p style="font-size:13px; color:#9CA3AF; line-height:1.6; text-align:center; margin:0;">
        Need help? Reply to this email or reach us at
        <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_RED};">${SUPPORT_EMAIL}</a>.<br/>
        We typically respond within one business day.
      </p>
    `);

    await sendEmail({
      to: email,
      subject: `Welcome to ${config.app.name} – Empowering Global Innovators!`,
      html,
    });

    res.status(200).json({ message: 'Welcome email sent successfully' });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// ---------------------------------------------------------------------------
// Weekly reminder emails (cron-scheduled)
// ---------------------------------------------------------------------------
const generateReminderHTML = () => baseTemplate(`
  <!-- Header line -->
  <div style="width:48px; height:4px; background:${BRAND_RED}; border-radius:2px; margin-bottom:24px;"></div>

  <h2 style="font-size:20px; font-weight:700; color:#111827; margin-bottom:12px; line-height:1.3;">
    You've got things waiting on ${BRAND_NAME} 👋
  </h2>
  <p style="font-size:15px; color:#374151; line-height:1.7; margin-bottom:28px;">
    It's been a little while! Here's a quick look at what's happening on the platform — jump back in to stay connected with your network.
  </p>

  <!-- Activity cards -->
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
    <tr>
      <td width="48%" style="padding:16px; background:#FEF2F2; border-radius:10px; vertical-align:top;">
        <p style="font-size:22px; margin:0 0 6px;">📬</p>
        <p style="font-size:13px; font-weight:700; color:#111827; margin:0 0 4px;">New messages</p>
        <p style="font-size:12px; color:#6B7280; margin:0; line-height:1.5;">Check your inbox for replies and new conversations.</p>
      </td>
      <td width="4%"></td>
      <td width="48%" style="padding:16px; background:#FEF2F2; border-radius:10px; vertical-align:top;">
        <p style="font-size:22px; margin:0 0 6px;">🔔</p>
        <p style="font-size:13px; font-weight:700; color:#111827; margin:0 0 4px;">Notifications</p>
        <p style="font-size:12px; color:#6B7280; margin:0; line-height:1.5;">You may have pending connection requests or project updates.</p>
      </td>
    </tr>
    <tr><td colspan="3" style="height:12px;"></td></tr>
    <tr>
      <td width="48%" style="padding:16px; background:#FEF2F2; border-radius:10px; vertical-align:top;">
        <p style="font-size:22px; margin:0 0 6px;">💼</p>
        <p style="font-size:13px; font-weight:700; color:#111827; margin:0 0 4px;">Open projects</p>
        <p style="font-size:12px; color:#6B7280; margin:0; line-height:1.5;">New research and industry projects are looking for collaborators.</p>
      </td>
      <td width="4%"></td>
      <td width="48%" style="padding:16px; background:#FEF2F2; border-radius:10px; vertical-align:top;">
        <p style="font-size:22px; margin:0 0 6px;">🌐</p>
        <p style="font-size:13px; font-weight:700; color:#111827; margin:0 0 4px;">Discussions</p>
        <p style="font-size:12px; color:#6B7280; margin:0; line-height:1.5;">Join ongoing conversations and share your perspective.</p>
      </td>
    </tr>
  </table>

  <!-- CTA -->
  <div style="text-align:center; margin-bottom:32px;">
    <a href="${FRONTEND_URL}"
       style="display:inline-block; background:${BRAND_RED}; color:#ffffff; text-decoration:none; font-size:15px; font-weight:700; padding:14px 36px; border-radius:10px;">
      Catch up on ${BRAND_NAME} →
    </a>
  </div>

  <hr style="border:none; border-top:1px solid #F3F4F6; margin:0 0 20px;" />
  <p style="font-size:12px; color:#9CA3AF; text-align:center; line-height:1.6; margin:0;">
    You're receiving this because you have an account on ${BRAND_NAME}.<br/>
    To stop these emails, <a href="mailto:unsubscribe@researo.com?subject=Unsubscribe" style="color:#9CA3AF;">unsubscribe here</a>.
  </p>
`);

export const sendDailyReminderEmails = async () => {
  try {
    const [students, professors, businesses] = await Promise.all([
      prisma.student.findMany({ select: { id: true, email: true, fullName: true } }),
      prisma.professor.findMany({ where: { isApproved: true }, select: { id: true, email: true, fullName: true } }),
      prisma.business.findMany({ select: { id: true, email: true, companyName: true } }),
    ]);

    const allEmails = [
      ...students.map(u => u.email),
      ...professors.map(u => u.email),
      ...businesses.map(u => u.email),
    ].map(to =>
      sendEmail({
        to,
        subject: `A Notification Reminder from ${config.app.name}`,
        html: generateReminderHTML(),
      })
    );

    await Promise.all(allEmails);

    const total = students.length + professors.length + businesses.length;
    console.log(`Sent ${total} reminder emails`);
    return { success: true, emailsSent: { total, students: students.length, professors: professors.length, businesses: businesses.length } };
  } catch (error) {
    console.error('Error sending reminder emails:', error);
    throw error;
  }
};

export const scheduleWeeklyEmails = () => {
  // Every Monday at 18:00
  cron.schedule('0 18 * * 1', async () => {
    try {
      await sendDailyReminderEmails();
    } catch (error) {
      console.error('Failed to send weekly emails:', error);
    }
  });
};
