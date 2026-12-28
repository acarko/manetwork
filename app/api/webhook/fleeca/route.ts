import { NextResponse } from 'next/server';
import { payerRoutingOf, verifySignature, type FleecaPaymentData } from '@/lib/fleeca';
import { applyFleecaResult, fleecaLog } from '@/features/payments/server/payments';

export const dynamic = 'force-dynamic';

/**
 * Fleeca callback — public but signed. Set the callback URL in Merchant Center to  <SITE_URL>/api/webhook/fleeca
 * The signature is checked against the RAW body before anything is parsed.
 */
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? null;
  const raw = await req.text();
  try {
    if (!verifySignature(raw, req.headers.get('x-fleeca-signature'))) {
      await fleecaLog('webhook.bad_signature', false, { ip, message: 'Invalid signature' });
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
    }
    let d: FleecaPaymentData | null = null;
    try {
      d = JSON.parse(raw);
    } catch {
      /* handled below */
    }
    if (!d || typeof d !== 'object' || typeof d.payment_id !== 'string' || typeof d.status !== 'string') {
      await fleecaLog('webhook.bad_body', false, { ip, message: 'Invalid body' });
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }
    if (!d.payer_routing) d.payer_routing = payerRoutingOf(d);
    const r = await applyFleecaResult(d);
    await fleecaLog('webhook', r.outcome !== 'unknown', { paymentId: d.payment_id, ip, message: `${d.status} → ${r.outcome}${r.reason ? ` (${r.reason})` : ''}`, payload: d });
    if (r.outcome === 'unknown') return NextResponse.json({ error: 'Unknown payment' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[webhook/fleeca]', err);
    await fleecaLog('webhook.error', false, { ip, message: 'Server error' });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
