import type { Metadata } from 'next';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { PageIntro } from '@/components/layout/PageIntro';
import { BookingFlow } from '@/features/booking';

export const metadata: Metadata = { title: 'Seans rezervasyonu' };

/**
 * /studios/book — the Ma. Bot booking flow, behind <RequireAuth> (server-side).
 */
export default function BookingPage() {
  return (
    <RequireAuth from="/studios/book">
      <PageIntro index="DB" kicker="Ma. Bot" title="Seans rezervasyonu" wide />
      <section className="surface-paper section">
        <div className="container">
          <BookingFlow />
        </div>
      </section>
    </RequireAuth>
  );
}
