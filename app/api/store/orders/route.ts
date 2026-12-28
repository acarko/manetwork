import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { cancelMyOrder, listMyOrders } from '@/features/store/server/orders';
import { assertAccess } from '@/features/auth/server/access';
import { StoreError, storeHandler, str } from '@/features/store/server/http';

export const dynamic = 'force-dynamic';

/** GET → my orders. */
export const GET = authGet(
  storeHandler(async (_req, session) => {
    assertAccess(session, {});
    return jsonResponse({ orders: await listMyOrders(session.account.id) });
  }),
  { access: {} },
);

/** POST { action: 'cancel', orderNo } → cancel one of my unpaid orders. */
export const POST = authPost(
  storeHandler(async (req, session) => {
    assertAccess(session, {});
    const b = await readBody<{ action: string; orderNo: string }>(req);
    if (b.action !== 'cancel') throw new StoreError('Unknown action.');
    await cancelMyOrder(session.account.id, str(b.orderNo, 30));
    return jsonResponse({ ok: true });
  }),
  { access: {} },
);
