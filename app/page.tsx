import Link from 'next/link';
import { getArtists, getHeroSlides, getLabels, getReleases, getVentures } from '@/content';
import { SectionHead } from '@/components/ui/SectionHead';
import { ArtistIndex } from '@/components/blocks/ArtistIndex';
import { ReleaseGrid } from '@/components/blocks/ReleaseGrid';
import { LabelFeature } from '@/components/blocks/LabelFeature';
import { VentureList } from '@/components/blocks/VentureList';
import { StudioRooms } from '@/components/blocks/StudioRooms';
import { DemoCallout, DepartmentGrid, Leadership } from '@/components/blocks/Company';
import { DoozeBotPanel } from '@/features/booking';
import { Hero } from '@/sections/home/Hero';
import { Manifesto } from '@/sections/home/Manifesto';
import styles from '@/app/home.module.css';

const More = ({ to, children }: { to: string; children: string }) => (
  <Link href={to} className={styles.more}>
    {children} <span aria-hidden="true">→</span>
  </Link>
);

export default async function HomePage() {
  const [labels, artists, slides, latest, ventures] = await Promise.all([
    getLabels(),
    getArtists(),
    getHeroSlides(),
    getReleases(4),
    getVentures(),
  ]);
  const [flagship, sub] = labels;

  return (
    <>
      <Hero slides={slides} />
      <Manifesto />

      {/* Labels — per the wireframe: the two houses, side by side */}
      <section className="surface-ink section" aria-labelledby="labels-title">
        <div className="container">
          <SectionHead
            id="labels-title"
            index="02"
            kicker="Plak şirketleri"
            title={
              <>
                İki ev, <em>tek ses sistemi</em>
              </>
            }
            aside={<More to="/labels">Tüm plak şirketleri</More>}
          />
          <div className={styles.labels}>
            <LabelFeature label={flagship} index={1} />
            <div className={styles.labelOffset}>
              <LabelFeature label={sub} index={2} />
            </div>
          </div>
        </div>
      </section>

      <section className="surface-paper section" aria-labelledby="artists-title">
        <div className="container">
          <SectionHead id="artists-title" index="03" kicker="Sanatçılar" title="Kadro" aside={<More to="/artists">Tüm kadro</More>} />
          <ArtistIndex artists={artists} labels={labels} />
        </div>
      </section>

      <section className="surface-ink section" aria-labelledby="releases-title">
        <div className="container">
          <SectionHead
            id="releases-title"
            index="04"
            kicker="Yayınlar"
            title={
              <>
                Katalogdan <em>yeni çıkanlar</em>
              </>
            }
            aside={<More to="/releases">Tüm yayınlar</More>}
          />
          <ReleaseGrid releases={latest} />
        </div>
      </section>

      <section className="surface-paper section" aria-labelledby="studios-title">
        <div className="container">
          <SectionHead
            id="studios-title"
            index="05"
            kicker="Stüdyolar"
            title={
              <>
                Üç oda, <em>botla rezervasyon</em>
              </>
            }
            aside={<More to="/studios">Stüdyolar</More>}
          />
          <div className={styles.studios}>
            <div>
              <p className={styles.studioLead}>
                Recordooze grupları için analog kayıt, Deadwax için bir beat lab ve her ikisine hizmet veren bir mühendislik ekibi. Anlaşmalı
                sanatçılar prodüktör, oda, gün ve saat seçerek doğrudan Dooze Bot üzerinden zaman ayırtır.
              </p>
              <StudioRooms />
            </div>
            <DoozeBotPanel />
          </div>
        </div>
      </section>

      <section className="surface-ink section" aria-labelledby="eco-title">
        <div className="container">
          <SectionHead
            id="eco-title"
            index="06"
            kicker="Mağazalar ve bağlantılar"
            title={
              <>
                Stüdyo kapısının <em>ötesinde</em>
              </>
            }
            aside={<More to="/connections">Bağlantılar</More>}
          />
          <VentureList ventures={ventures} />
        </div>
      </section>

      <section className="surface-paper section" aria-labelledby="team-title">
        <div className="container">
          <SectionHead id="team-title" index="07" kicker="Ekip" title="Arkasındaki insanlar" aside={<More to="/team">Ekip</More>} />
          <Leadership />
          <div className={styles.depts}>
            <DepartmentGrid />
          </div>
          <div className={styles.callout}>
            <DemoCallout />
          </div>
        </div>
      </section>
    </>
  );
}
