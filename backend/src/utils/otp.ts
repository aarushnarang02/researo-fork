import { config } from '../config/app.config.ts';

function generateCode(): string {
  const chars = '0123456789';
  let code = '';
  for (let i = 0; i < config.otp.length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default generateCode;
