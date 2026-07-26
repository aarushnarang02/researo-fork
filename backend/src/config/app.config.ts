/**
 * Central application configuration.
 * All tunable settings live here — change values in your .env file
 * or edit the defaults below.
 */
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  app: {
    name: process.env.APP_NAME || 'ProbeSTEM',
    url: process.env.APP_URL || 'https://probestem.com',
  },

  smtp: {
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: Number(process.env.SMTP_PORT) || 465,
    /** true = SSL (port 465), false = STARTTLS (port 587) */
    secure: process.env.SMTP_SECURE !== 'false',
    user: process.env.EMAIL_USER || 'admin@probestem.com',
    password: process.env.EMAIL_PASSWORD || '',
    fromName: process.env.EMAIL_FROM_NAME || 'ProbeSTEM',
    fromAddress: process.env.EMAIL_FROM_ADDRESS || 'admin@probestem.com',
  },

  jwt: {
    /** Secret used for regular auth tokens (login) */
    secret: process.env.JWT_SECRET || 'change-me-jwt-secret',
    /** How long a login token stays valid */
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    /**
     * Secret used for the short-lived "email verified" token
     * issued after OTP validation.  Can be different from JWT_SECRET.
     */
    verifiedEmailSecret:
      process.env.JWT_VERIFIED_EMAIL_SECRET ||
      process.env.JWT_SECRET ||
      'change-me-verified-secret',
    /** How long the "email verified" token is valid (must complete signup within this window) */
    verifiedEmailExpiresIn: process.env.JWT_VERIFIED_EMAIL_EXPIRES_IN || '30m',
  },

  otp: {
    /** Milliseconds before an OTP code expires (default: 10 minutes) */
    expiryMs: Number(process.env.OTP_EXPIRY_MS) || 10 * 60 * 1000,
    /** Number of digits in the OTP code */
    length: Number(process.env.OTP_LENGTH) || 6,
  },
} as const;
