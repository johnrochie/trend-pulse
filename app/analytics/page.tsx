import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analytics Dashboard | Trend Pulse',
  description: 'Track website performance, traffic, and automation health',
  robots: { index: false, follow: true },
  alternates: { canonical: '/analytics' },
};

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-[#0B0F14]">
      <AnalyticsDashboard />
    </div>
  );
}