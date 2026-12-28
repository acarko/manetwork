import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/PageIntro';
import { SectionHead } from '@/components/ui/SectionHead';
import { StudioRooms } from '@/components/blocks/StudioRooms';
import { DoozeBotPanel } from '@/features/booking';
import styles from '@/styles/InnerPages.module.css';

export const metadata: Metadata = { title: 'Stüdyolar' };

const steps = [
  ['Giriş yap', 'UCP hesabınla giriş yap. Anlaşmalı sanatçılar ve ekip stüdyoya erişebilir.'],
  ['Seç', 'Prodüktör, oda, tarih, saat ve seans türü — tek formda.'],
  ['Onayla', 'Dooze Bot saati tutar, stüdyo ekibi onaylar.'],
];

export default function StudiosPage() {
  return (
    <>
      <PageIntro
        index="S"
        kicker="Stüdyolar"
        title={
          <>
            Stüdyo<em>lar</em>
          </>
        }
        lead="Rockford Hills’te, iki plak şirketinin de arkasındaki mühendislik ekibinin işlettiği üç oda. Seanslar Dooze Bot üzerinden ayrılır."
      />
      <section className="surface-paper section">
        <div className={`container ${styles.split}`}>
          <div>
            <SectionHead index="S1" kicker="Odalar" title="Odalar" />
            <StudioRooms />
          </div>
          <div className={styles.sticky}>
            <DoozeBotPanel />
            <ol className={styles.steps}>
              {steps.map(([t, d], i) => (
                <li key={t}>
                  <span className="t-meta">{String(i + 1).padStart(2, '0')}</span>
                  <strong>{t}</strong>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
