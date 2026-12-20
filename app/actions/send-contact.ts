'use server';

import { Resend } from 'resend';
import { getClientIp, checkRateLimit } from '@/lib/rate-limit';
import { escapeHtml, stripHeaderNewlines } from '@/lib/text';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendContactEmail(formData: FormData) {
  const honeypot = formData.get('website_url') as string;
  if (honeypot) {
    return { ok: true, data: null };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, 'contact').ok) {
    return { ok: false, error: 'Too many messages. Please try again later.' };
  }

  const name = stripHeaderNewlines((formData.get('name') as string) || '');
  const subject = stripHeaderNewlines((formData.get('subject') as string) || '');
  const message = (formData.get('message') as string) || '';

  const to = stripHeaderNewlines(process.env.RESEND_TO || '');
  const from = stripHeaderNewlines(process.env.RESEND_FROM ?? 'Trend Pulse <onboarding@resend.dev>');
  const replyToRaw = formData.get('email');
  const replyTo =
    typeof replyToRaw === 'string' && replyToRaw.trim()
      ? stripHeaderNewlines(replyToRaw.trim())
      : undefined;

  if (!process.env.RESEND_API_KEY || !to) {
    return { ok: false, error: 'Contact form not configured.' };
  }

  try {
    const { error } = await resend.emails.send({
      from,
      to: [to],
      ...(replyTo ? { replyTo } : {}),
      subject: subject ? `Contact: ${subject}` : 'Contact form submission',
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name) || '(not provided)'}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject) || '(not provided)'}</p>
        <h3>Message</h3>
        <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      `,
    });

    if (error) return { ok: false, error: error.message };
    return { ok: true, data: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to send message';
    return { ok: false, error: msg };
  }
}
