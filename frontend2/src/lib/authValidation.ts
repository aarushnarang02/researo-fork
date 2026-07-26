/** Shared auth validation helpers used by SignupPage and StaticAuthSection */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MAX_EMAIL_LENGTH = 254;
export const MAX_PASSWORD_LENGTH = 128;
export const MIN_PASSWORD_LENGTH = 8;

/**
 * Validates email format.
 * Returns an error string if invalid, null if valid.
 */
export const validateEmail = (email: string): string | null => {
  const trimmed = email.trim();
  if (!trimmed) return 'Email is required';
  if (trimmed.length > MAX_EMAIL_LENGTH) return `Email must be under ${MAX_EMAIL_LENGTH} characters`;
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
  return null;
};

/**
 * Validates password strength.
 * Returns an error string if invalid, null if valid.
 */
export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required';
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  if (password.length > MAX_PASSWORD_LENGTH) return `Password must be under ${MAX_PASSWORD_LENGTH} characters`;
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  return null;
};

/** Normalizes email: lowercase + trim */
export const normalizeEmail = (email: string): string => email.toLowerCase().trim();
