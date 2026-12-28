import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/PageIntro';
import { getPublicProducts, getSettings } from '@/features/store/server/catalog';
import { ProductCard } from '@/features/store/ui/ProductCard';
import { StoreBarServer } from '@/features/store/ui/StoreBarServer';
import styles from '@/features/store/ui/Store.module.css';

export const metadata: Metadata = { title: 'Mağaza' };
export const dynamic = 'force-dynamic';

export default async function StorePage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  const [settings, products] = await Promise.all([getSettings(), getPublicProducts({ categorySlug: category, q })]);

  return (
    <>
      <PageIntro index="SH" kicker="Mağaza" title="Mağaza" lead="Plaklar, ekipman ve resmî Ma. Corp ürünleri — buradan sipariş ver, Fleeca ile öde, mağazadan teslim al ya da adrese getirt." aside="Fleeca ile öde" />
      <section className="surface-paper section">
        <div className="container">
          {!settings.storeOpen && <p className={`${styles.notice} ${styles.noticeInk}`} role="status">Mağaza şu an kapalı — göz atabilirsin ama siparişler durduruldu.</p>}
          {settings.announcement && <p className={styles.notice} role="status">{settings.announcement}</p>}

          <StoreBarServer />

          {products.length ? (
            <div className={styles.grid}>{products.map((p) => <ProductCard key={p.id} p={p} storeOpen={settings.storeOpen} />)}</div>
          ) : (
            <p className={styles.empty}>{q || category ? 'Aramana uyan bir şey bulunamadı.' : 'Raflar şimdilik boş — yakında tekrar uğra.'}</p>
          )}
        </div>
      </section>
    </>
  );
}
