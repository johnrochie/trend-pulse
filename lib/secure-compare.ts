import { timingSafeEqual } from 'crypto';

/**
 * Constant-time string comparison that never throws on length mismatch.
 * Unequal lengths still run a dummy compare so timingSafeEqual is not skipped.
 */
export function timingSafeEqualString(left: string, right: string): boolean {
  const leftBuf = Buffer.from(left);
  const rightBuf = Buffer.from(right);

  if (leftBuf.length !== rightBuf.length) {
    if (leftBuf.length > 0) {
      timingSafeEqual(leftBuf, leftBuf);
    }
    return false;
  }

  return timingSafeEqual(leftBuf, rightBuf);
}

export function authorizeBearerSecret(
  authorizationHeader: string | null,
  secret: string | undefined
): 'missing-secret' | 'unauthorized' | 'ok' {
  if (!secret) return 'missing-secret';
  const provided = authorizationHeader ?? '';
  return timingSafeEqualString(provided, `Bearer ${secret}`) ? 'ok' : 'unauthorized';
}
