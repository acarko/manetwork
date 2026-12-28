import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { PageIntro } from '@/components/layout/PageIntro';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { readSessionOnce } from '@/features/auth/server/session';
import { listMyOrders } from '@/features/store/server/orders';
import { MyOrders } from '@/features/store/ui/MyOrders';
import { StoreBarServer } from '@/features/store/ui/StoreBarServer';
import styles from '@/features/store/ui/Store.module.css';

export const metadata: Metadata = { title: 'Siparişlerim' };
export const dynamic = 'force-dynamic';

/** Başlık ve menü hemen gelir; sipariş listesi hazır olunca aynı sayfaya akar. */
export default function MyOrdersPage() {
  return (
    <RequireAuth from="/store/orders">
      <PageIntro index="SH" kicker="Mağaza" title="Siparişlerim" lead="Ma. Corp Mağaza’dan verdiğin tüm siparişler." compact />
      <section className="surface-paper section">
        <div className="container">
          <StoreBarServer />
          <Link href="/store" scroll={false} className={styles.crumb}>← Mağazaya dön</Link>
          <Suspense fallback={<div style={{ minHeight: '12rem' }} aria-busy="true" />}>
            <OrderList />
          </Suspense>
        </div>
      </section>
    </RequireAuth>
  );
}

async function OrderList() {
  const session = await readSessionOnce();
  const orders = session?.account ? await listMyOrders(session.account.id) : [];
  return <MyOrders orders={orders} />;
}
