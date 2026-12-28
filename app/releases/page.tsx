import type { Metadata } from 'next';
import { getReleases } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { ReleaseGrid } from '@/components/blocks/ReleaseGrid';
import { ShowMore } from '@/components/blocks/ShowMore';

export const metadata: Metadata = { title: 'Yayınlar' };

export default async function ReleasesPage() {
  const all = await getReleases();
  const first = all.slice(0, 8);
  const rest = all.slice(8);
  return (
    <>
      <PageIntro
        index="R"
        kicker="Yayınlar"
        aside={`${all.length} yayın`}
        title={
          <>
            Kata<em>log</em>
          </>
        }
        lead="Tüm Recordooze (RDZ) ve Deadwax (DWX) yayınları, en yeniden eskiye. Dinleme ve mağaza bağlantıları her yayınla birlikte eklenir."
      />
      <section className="surface-ink section">
        <div className="container">
          <ReleaseGrid releases={first} />
          {rest.length > 0 && (
            <ShowMore count={rest.length}>
              <ReleaseGrid releases={rest} />
            </ShowMore>
          )}
        </div>
      </section>
    </>
  );
}
