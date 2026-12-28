import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageIntro } from '@/components/layout/PageIntro';
import { getPublicProduct, getSettings, unitsLeft } from '@/features/store/server/catalog';
import { formatMoney } from '@/features/store/types';
import { AddToCart } from '@/features/store/ui/AddToCart';
import { Gallery } from '@/features/store/ui/Gallery';
import { StoreBarServer } from '@/features/store/ui/StoreBarServer';
import styles from '@/features/store/ui/Store.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPublicProduct((await params).slug);
  return { title: p?.name ?? 'Mağaza', description: p?.summary || undefined };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const [p, settings] = await Promise.all([params.then((x) => getPublicProduct(x.slug)), getSettings()]);
  if (!p) notFound();
  const left = unitsLeft(p);
  const soldOut = left !== null && left < 1;

  return (
    <>
      <PageIntro index="SH" kicker="Mağaza" title="Mağaza" lead="Plaklar, ekipman ve resmî Ma. Corp ürünleri — buradan sipariş ver, Fleeca ile öde, mağazadan teslim al ya da adrese getirt." aside="Fleeca ile öde" />
      <section className="surface-paper section">
        <div className="container">
          <StoreBarServer />
          <Link href="/store" scroll={false} className={styles.crumb}>← Tüm ürünler</Link>
          <div className={styles.detail}>
            <Gallery images={p.images} name={p.name} />
            <div className={styles.info}>
              <h2 className={styles.title}>{p.name}</h2>
              {p.summary && <p className={styles.productSummary}>{p.summary}</p>}
              <p className={styles.bigPrice}>
                {formatMoney(p.price)}
                {p.comparePrice && <span className={styles.was}>{formatMoney(p.comparePrice)}</span>}
              </p>
              {!settings.storeOpen && <p className={styles.notice}>Mağaza şu an kapalı.</p>}
              <AddToCart productId={p.id} available={left} maxPerOrder={p.maxPerOrder} disabled={soldOut || !settings.storeOpen} />
              <p className={styles.stock}>
                {soldOut ? 'Tükendi' : left !== null && left <= 5 ? `Son ${left} adet` : 'Stokta'}
                {p.maxPerOrder ? ` · siparişte en fazla ${p.maxPerOrder} adet` : ''}
              </p>
              {p.description && <p className={styles.desc}>{p.description}</p>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
