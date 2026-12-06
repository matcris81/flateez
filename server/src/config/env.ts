const DEV_FALLBACK_SECRET = 'dev-only-secret-do-not-use-in-production';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }

  console.warn('⚠️  JWT_SECRET is not set — using an insecure development fallback.');
  return DEV_FALLBACK_SECRET;
}
