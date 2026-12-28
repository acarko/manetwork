import type { Metadata } from 'next';
import PaymentReturnPage from '@/app/store/payment/page';

export const metadata: Metadata = { title: 'Payment' };
export const dynamic = 'force-dynamic';

/** Fleeca's redirect URL points here (/odeme/basarili?payment_id=…); it shows the same result page as /store/payment. */
export default PaymentReturnPage;
