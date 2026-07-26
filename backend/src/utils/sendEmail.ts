import nodemailer from 'nodemailer';
import { config } from '../config/app.config.ts';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.secure,
  auth: {
    user: config.smtp.user,
    pass: config.smtp.password,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  const { to, subject, html } = options;
  const from = config.smtp.fromAddress;

  if (!to || !subject) {
    throw new Error('Missing required fields: to and subject are required.');
  }

  if (!isValidEmail(to) || !isValidEmail(from)) {
    throw new Error('Invalid email format.');
  }

  const mailOptions = {
    from: {
      name: config.smtp.fromName,
      address: from,
    },
    to,
    subject,
    html,
    headers: {
      'X-Mailer': config.app.name,
      'X-Priority': '1',
      'X-MSMail-Priority': 'High',
      Importance: 'high',
      'List-Unsubscribe': `<mailto:unsubscribe@${config.smtp.fromAddress.split('@')[1]}>`,
    },
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error occurred'
    );
  }
};
