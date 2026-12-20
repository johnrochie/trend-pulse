const EXACT_PUSH_HOSTS = new Set([
  'updates.push.services.mozilla.com',
  'fcm.googleapis.com',
  'web.push.apple.com',
]);

const SUFFIX_PUSH_HOSTS = [
  '.push.services.mozilla.com',
  '.push.apple.com',
  '.notify.windows.com',
];

export function isAllowedPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== 'string' || !endpoint.trim()) return false;

  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:') return false;

    const hostname = url.hostname.toLowerCase();
    if (EXACT_PUSH_HOSTS.has(hostname)) return true;
    if (hostname === 'notify.windows.com') return true;
    return SUFFIX_PUSH_HOSTS.some((suffix) => hostname.endsWith(suffix));
  } catch {
    return false;
  }
}

export function isValidPushSubscription(subscription: unknown): subscription is {
  endpoint: string;
  keys: { p256dh: string; auth: string };
} {
  if (!subscription || typeof subscription !== 'object') return false;

  const candidate = subscription as {
    endpoint?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown };
  };

  return (
    isAllowedPushEndpoint(candidate.endpoint) &&
    typeof candidate.keys?.p256dh === 'string' &&
    candidate.keys.p256dh.trim().length > 0 &&
    typeof candidate.keys?.auth === 'string' &&
    candidate.keys.auth.trim().length > 0
  );
}
