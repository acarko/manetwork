import type { Metadata } from 'next';
import { getVentures } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { VentureList } from '@/components/blocks/VentureList';

export const metadata: Metadata = { title: 'Bağlantılar' };

export default async function ConnectionsPage() {
  const connected = await getVentures(['venue', 'events', 'broadcast', 'partner']);
  return (
    <>
      <PageIntro
        index="C"
        kicker="Bağlantılar ve ortaklar"
        title={
          <>
            Bağlantı<em>lar</em>
          </>
        }
        lead="Ma. Corp müziğini stüdyodan çıkarıp şehre taşıyan sahne, etkinlik kolu ve radyo ağı."
      />
      <section className="surface-ink section">
        <div className="container">
          <VentureList ventures={connected} />
        </div>
      </section>
    </>
  );
}
