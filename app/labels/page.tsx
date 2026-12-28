import type { Metadata } from 'next';
import { getLabels } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { LabelFeature } from '@/components/blocks/LabelFeature';
import styles from '@/styles/InnerPages.module.css';

export const metadata: Metadata = { title: 'Plak Şirketleri' };

export default async function LabelsPage() {
  const labels = await getLabels();
  return (
    <>
      <PageIntro
        index="L"
        kicker="Plak şirketleri"
        title="Plak şirketleri"
        lead="Analog odalar üzerine kurulu bir ana plak şirketi ve şehrin sokak sesi üzerine kurulu bir alt plak şirketi. Ayrı kimlikler, ortak altyapı."
      />
      <section className="surface-ink section">
        <div className={`container ${styles.labels}`}>
          {labels.map((l, i) => (
            <LabelFeature key={l.id} label={l} index={i + 1} showRoster />
          ))}
        </div>
      </section>
    </>
  );
}
