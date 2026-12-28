import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import * as admin from '@/features/store/server/admin';
import * as orders from '@/features/store/server/orders';
import { assertAccess } from '@/features/auth/server/access';
import { reconcilePayment } from '@/features/payments/server/payments';
import { StoreError, assertStorePermission, int, isUuid, storeHandler, str } from '@/features/store/server/http';
import { getSettings } from '@/features/store/server/catalog';
import { STORE_PERM } from '@/features/store/types';

export const dynamic = 'force-dynamic';

const P = STORE_PERM;

/**
 * GET /api/store/admin?resource=overview|products|categories|orders|order|payments|discounts|settings
 *   orders: &status=…&q=…&page=…   order: &id=…
 * Every resource checks its own permission (`store.manage` or "*" passes all).
 */
export const GET = authGet(
  storeHandler(async (req, session) => {
    const u = new URL(req.url).searchParams;
    switch (u.get('resource')) {
      case 'overview': assertStorePermission(session, P.view); return jsonResponse(await admin.getOverview());
      case 'products': assertStorePermission(session, P.products); return jsonResponse({ products: await admin.listProducts(), categories: await admin.listCategories() });
      case 'categories': assertStorePermission(session, P.products); return jsonResponse({ categories: await admin.listCategories() });
      case 'orders': {
        assertStorePermission(session, P.orders);
        await orders.expireStaleOrders().catch(() => undefined);
        return jsonResponse(await orders.listOrders({ status: u.get('status') ?? undefined, q: u.get('q') ?? undefined, page: int(u.get('page')) ?? 1 }));
      }
      case 'order': {
        assertStorePermission(session, P.orders);
        const id = u.get('id');
        if (!isUuid(id)) throw new StoreError('Invalid order.');
        return jsonResponse({ order: await orders.getOrder(id) });
      }
      case 'payments': assertStorePermission(session, P.orders); return jsonResponse(await admin.listPayments());
      case 'discounts': assertStorePermission(session, P.discounts); return jsonResponse({ discounts: await admin.listDiscounts() });
      case 'settings': assertStorePermission(session, P.settings); return jsonResponse({ settings: await getSettings() });
      default: throw new StoreError('Unknown resource.');
    }
  }),
  { access: {} },
);

type Body = Record<string, unknown> & { action?: string };

/** POST { action, … } — product.save/delete/stock · category.save/delete · discount.save/delete · settings.save ·
 *  order.status/cancel/refund/note · payment.refresh */
export const POST = authPost(
  storeHandler(async (req, session) => {
    const b = await readBody<Body>(req);
    assertAccess(session, {});
    const action = String(b.action ?? '');
    const need = (perm: string) => assertStorePermission(session, perm);
    switch (action) {
      case 'product.save': need(P.products); return jsonResponse(await admin.saveProduct(b));
      case 'product.stock': need(P.products); await admin.setProductStock(String(b.id), b.stock); break;
      case 'product.delete': need(P.products); await admin.deleteProduct(String(b.id)); break;
      case 'category.save': need(P.products); await admin.saveCategory(b); break;
      case 'category.delete': need(P.products); await admin.deleteCategory(String(b.id)); break;
      case 'discount.save': need(P.discounts); await admin.saveDiscount(b); break;
      case 'discount.delete': need(P.discounts); await admin.deleteDiscount(String(b.id)); break;
      case 'settings.save': need(P.settings); return jsonResponse({ settings: await admin.saveSettings(b) });
      case 'order.status': need(P.orders); if (!isUuid(b.id)) throw new StoreError('Invalid order.'); await orders.setOrderStatus(session, b.id, String(b.status), b.trackingNo); break;
      case 'order.cancel': need(P.orders); if (!isUuid(b.id)) throw new StoreError('Invalid order.'); await orders.cancelOrder(session, b.id, str(b.reason, 200)); break;
      case 'order.refund': need(P.orders); if (!isUuid(b.id)) throw new StoreError('Invalid order.'); await orders.refundOrder(session, b.id, str(b.routing, 20)); break;
      case 'order.note': need(P.orders); if (!isUuid(b.id)) throw new StoreError('Invalid order.'); await orders.setOrderNote(session, b.id, str(b.note, 1000)); break;
      case 'payment.refresh': need(P.orders); await reconcilePayment(str(b.paymentId, 80)); break;
      default: throw new StoreError('Unknown action.');
    }
    return jsonResponse({ ok: true });
  }),
  { access: {} },
);
