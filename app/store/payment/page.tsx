import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/PageIntro';
import { Button } from '@/components/ui/Button';
import { readSession } from '@/features/auth/server/session';
import { latestStorePayment, reconcilePayment } from '@/features/payments/server/payments';
import styles from '@/features/store/ui/Store.module.css';

export const metadata: Metadata = { title: 'Ödeme' };
export const dynamic = 'force-dynamic';

/** Fleeca sends the payer back here (?payment_id=…). Set this page's full URL as the "redirect URL" in Merchant Center. */
export default async function PaymentReturnPage({ searchParams }: { searchParams: Promise<{ payment_id?: string }> }) {
  const { payment_id } = await searchParams;
  return <Result paymentId={payment_id} />;
}

async function Result({ paymentId }: { paymentId?: string }) {
  const session = await readSession();
  const accountId = session?.account?.id;
  // Giriş yapmadan verilen siparişlerin ödemesi hesaba bağlı değildir: payment_id ile bulunur.
  let payment = paymentId && paymentId.length <= 80 ? await reconcilePayment(paymentId).catch(() => null) : null;
  if (payment && ((payment.purpose !== 'store_order' && payment.purpose !== 'reservation') || (payment.account_id && payment.account_id !== accountId))) payment = null;
  // Fleeca may send the payer back without a payment_id: fall back to their latest store payment.
  if (!payment && accountId) {
    const latest = await latestStorePayment(accountId).catch(() => null);
    payment = latest ? await reconcilePayment(latest.payment_id).catch(() => latest) : null;
  }
  const mine = !!payment;
  const booking = payment?.purpose === 'reservation';

  const state = !mine ? 'unknown' : payment!.status === 'paid' ? 'paid' : payment!.status === 'refunded' ? 'refunded' : 'notpaid';
  const copy = booking
    ? {
        paid: ['Rezervasyonunuz başarılı', 'Ödemeniz alındı, rezervasyonunuz inceleme bekliyor. Onaylandığında bildirim alacaksınız.'],
        notpaid: ['Ödeme alınamadı', 'Rezervasyonunuz ödemeden kaynaklı kabul olmadı, tekrar deneyiniz.'],
        refunded: ['Ödeme iade edildi', 'Bu ödeme hesabına iade edildi.'],
        unknown: ['Ödeme bulunamadı', 'Yakın zamanlı bir ödeme bulamadık.'],
      }[state]
    : {
    paid: ['Ödeme alındı', 'Teşekkürler — siparişin onaylandı. Mağaza hazırlamaya başlayacak.'],
    notpaid: ['Ödeme alınamadı', 'Bu sipariş için bir ödeme almadık, bu yüzden hesabından para çekilmedi. Sipariş hâlâ bekletiliyorsa tekrar deneyebilirsin.'],
    refunded: ['Ödeme iade edildi', 'Bu ödeme hesabına iade edildi.'],
    unknown: ['Ödeme bulunamadı', 'Yakın zamanlı bir ödeme bulamadık.'],
  }[state];
  const retry = state === 'notpaid' && payment!.status === 'awaiting' && payment!.payment_link && payment!.expires_at > new Date() ? payment!.payment_link : null;

  return (
    <>
      <PageIntro index={booking ? 'DB' : 'SH'} kicker={booking ? 'Rezervasyon' : 'Mağaza'} title={copy[0]} />
      <section className="surface-paper section">
        <div className="container">
          <div className={styles.result}>
            <p>{copy[1]}</p>
            {mine && <p className={styles.cardMeta}>${payment!.amount} · {payment!.mode === 1 ? 'canlı' : 'test'}</p>}
            {booking ? (
              <div className={styles.actions}>
                {state === 'notpaid' ? <Button to="/studios/book" arrow>Tekrar dene</Button> : accountId && <Button to="/account" arrow>Hesabım</Button>}
                <Button to="/studios" variant="outline">Stüdyolar</Button>
              </div>
            ) : (
            <div className={styles.actions}>
              {retry && <Button href={retry} arrow>Tekrar dene</Button>}
              {accountId && <Button to="/store/orders" scroll={false} variant={retry ? 'outline' : 'solid'} arrow={!retry}>Siparişlerim</Button>}
              <Button to="/store" scroll={false} variant={retry || accountId ? 'outline' : 'solid'}>Mağazaya dön</Button>
            </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
