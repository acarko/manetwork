import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { checkout } from '@/features/store/server/orders';
import { storeHandler } from '@/features/store/server/http';

export const dynamic = 'force-dynamic';

/** POST /api/store/checkout → creates the order, reserves stock, returns the Fleeca payment link (null for a free order). Giriş gerekmez. */
export const POST = authPost(
  storeHandler(async (req, session) => jsonResponse(await checkout(session ?? null, await readBody<Record<string, unknown>>(req)))),
  { needsSession: false },
);
