import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/layout/PageIntro';
import { CartView } from '@/features/store/ui/CartView';
import { StoreBarServer } from '@/features/store/ui/StoreBarServer';
import styles from '@/features/store/ui/Store.module.css';

export const metadata: Metadata = { title: 'Sepet' };

export default function CartPage() {
  return (
    <>
      <PageIntro index="SH" kicker="Mağaza" title="Sepet" lead="Ürünlerini kontrol et, ardından Fleeca Bank ile öde." />
      <section className="surface-paper section">
        <div className="container">
          <StoreBarServer />
          <Link href="/store" scroll={false} className={styles.crumb}>← Alışverişe devam et</Link>
          <CartView />
        </div>
      </section>
    </>
  );
}
