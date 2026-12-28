import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/layout/PageIntro';
import { ProfileView } from '@/features/store/ui/ProfileView';
import { StoreBarServer } from '@/features/store/ui/StoreBarServer';
import styles from '@/features/store/ui/Store.module.css';

export const metadata: Metadata = { title: 'Bilgilerim' };

export default function StoreProfilePage() {
  return (
    <>
      <PageIntro index="SH" kicker="Mağaza" title="Bilgilerim" lead="Siparişlerinde kullanılacak bilgiler. Giriş yapmana gerek yok; bilgiler bu cihazda saklanır." />
      <section className="surface-paper section">
        <div className="container">
          <StoreBarServer />
          <Link href="/store" scroll={false} className={styles.crumb}>← Mağazaya dön</Link>
          <ProfileView />
        </div>
      </section>
    </>
  );
}
