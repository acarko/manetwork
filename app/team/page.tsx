import type { Metadata } from 'next';
import { getDirectory } from '@/content';
import { PageIntro } from '@/components/layout/PageIntro';
import { SectionHead } from '@/components/ui/SectionHead';
import { DemoCallout, DepartmentGrid, Leadership } from '@/components/blocks/Company';
import styles from '@/styles/InnerPages.module.css';

export const metadata: Metadata = { title: 'Ekip' };

export default async function TeamPage() {
  const directory = await getDirectory();
  return (
    <>
      <PageIntro
        index="T"
        kicker="Çalışanlar ve ekip"
        title="Ekip"
        lead="Bir yönetim kurulu, iki plak şirketi yöneticisi ve demodan sahneye kadar her şeyi kapsayan altı departman."
      />
      <section className="surface-paper section">
        <div className="container">
          <SectionHead index="T1" kicker="Yönetim kurulu" title="Liderlik" />
          <Leadership />
          <div className={styles.block}>
            <SectionHead index="T2" kicker="Departmanlar" title="Departmanlar" />
            <DepartmentGrid />
          </div>
          <div className={styles.block}>
            <DemoCallout />
          </div>
          <div className={styles.block}>
            <SectionHead index="T3" kicker="Rehber" title="Santral" />
            <dl className={styles.directory}>
              {directory.map((d) => (
                <div key={d.label}>
                  <dt className="t-meta t-muted">{d.label}</dt>
                  <dd>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
