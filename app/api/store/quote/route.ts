import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { normalizeItems, priceCart } from '@/features/store/server/pricing';
import { storeHandler } from '@/features/store/server/http';

export const dynamic = 'force-dynamic';

/** POST /api/store/quote { items:[{productId,quantity}], code?, delivery? } → live prices, stock and totals. Public (needs no sign-in). */
export const POST = authPost(
  storeHandler(async (req) => {
    const b = await readBody<{ items: unknown; code: string; delivery: string }>(req);
    const priced = await priceCart({ items: normalizeItems(b.items), code: typeof b.code === 'string' ? b.code : null, delivery: b.delivery === 'delivery' ? 'delivery' : 'pickup' });
    return jsonResponse({ quote: priced.quote, settings: priced.settings });
  }),
  { needsSession: false },
);
