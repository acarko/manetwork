import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { AuthFlowError } from '@/features/auth/server/flow';
import { hasStorePermission } from '@/features/store/server/http';
import { STORE_PERM } from '@/features/store/types';
import { reconcilePayment } from '@/features/payments/server/payments';

export const dynamic = 'force-dynamic';

/** GET /api/payments/status?payment_id=… — the signed-in payer (or a store manager) checks a payment; falls back to Fleeca's API if the webhook is late. */
export const GET = authGet(async (req, session) => {
  const id = new URL(req.url).searchParams.get('payment_id')?.trim();
  if (!id || id.length > 80) throw new AuthFlowError('invalid_request', 400);
  const payment = await reconcilePayment(id);
  const account = session.account!;
  const isManager = hasStorePermission(session, STORE_PERM.orders);
  if (!payment || (payment.account_id !== account.id && !isManager)) throw new AuthFlowError('forbidden', 403);
  return jsonResponse({ paymentId: payment.payment_id, status: payment.status, amount: payment.amount, paidAt: payment.paid_at, reference: payment.reference });
}, { access: {} });
