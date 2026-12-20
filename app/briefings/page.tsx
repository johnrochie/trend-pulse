import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Briefings | Trend Pulse',
  description: 'Daily news briefings from Trend Pulse.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/daily-digest' },
};

export const dynamic = 'force-static';

export default function BriefingsPage() {
  // Redirect to the daily-digest archive page
  redirect('/daily-digest');
}
