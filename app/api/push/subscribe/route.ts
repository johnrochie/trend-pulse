import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { isValidPushSubscription } from '@/lib/push-endpoint';

export const dynamic = 'force-dynamic';

const SUBS_FILE = join(process.cwd(), 'data', 'push-subscriptions.json');
const MAX_SUBS = 2000;

function loadSubs(): any[] {
  try {
    const raw = readFileSync(SUBS_FILE, 'utf-8');
    return JSON.parse(raw).subscriptions ?? [];
  } catch {
    return [];
  }
}

function saveSubs(subs: any[]) {
  writeFileSync(SUBS_FILE, JSON.stringify({ subscriptions: subs, updatedAt: new Date().toISOString() }, null, 2));
}

export async function POST(req: NextRequest) {
  try {
    const { subscription } = await req.json();
    if (!isValidPushSubscription(subscription)) {
      return NextResponse.json({ ok: false, error: 'Invalid subscription' }, { status: 400 });
    }

    const rawExpiration = (subscription as { expirationTime?: unknown }).expirationTime;
    const sanitized = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
      expirationTime:
        typeof rawExpiration === 'number' || rawExpiration === null ? rawExpiration : null,
    };

    const subs = loadSubs();

    // Avoid duplicates
    const exists = subs.some((s) => s.endpoint === sanitized.endpoint);
    if (!exists) {
      subs.push(sanitized);
      // Ring buffer — keep only the newest MAX_SUBS
      if (subs.length > MAX_SUBS) subs.splice(0, subs.length - MAX_SUBS);
      saveSubs(subs);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Push subscribe error:', err);
    return NextResponse.json({ ok: false, error: 'Server error' }, { status: 500 });
  }
}
