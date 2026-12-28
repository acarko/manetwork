import type { Metadata } from 'next';
import { getArtists, getLabels } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { ArtistIndex } from '@/components/blocks/ArtistIndex';

export const metadata: Metadata = { title: 'Sanatçılar' };

export default async function ArtistsPage() {
  const [artists, labels] = await Promise.all([getArtists(), getLabels()]);
  return (
    <>
      <PageIntro
        index="A"
        kicker="Sanatçılar"
        aside={`${artists.length} sanatçı · ${labels.length} plak şirketi`}
        title="Kadro"
        lead="Recordooze canlı odasından gruplar, Deadwax’in rapçileri, yapımcıları ve kulüp sanatçıları — hepsi kendi çatımız altında imzalanır, geliştirilir ve yönetilir."
      />
      <section className="surface-paper section">
        <div className="container">
          <ArtistIndex artists={artists} labels={labels} />
        </div>
      </section>
    </>
  );
}
