import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { countUnread, listNotifications, markAllSeen } from '@/features/notifications/server/notifications';

export const dynamic = 'force-dynamic';

/** GET → { items, unread } · GET ?count=1 → { unread } (çanın üstündeki sayı için hafif sorgu) */
export const GET = authGet(
  async (req, session) => {
    const id = session.account?.id;
    if (!id) return jsonResponse({ items: [], unread: 0 });
    if (new URL(req.url).searchParams.get('count')) return jsonResponse({ unread: await countUnread(id) });
    return jsonResponse(await listNotifications(id));
  },
  { access: {} },
);

/** POST { action: 'seen' } → bildirimlerin hepsini görüldü işaretler */
export const POST = authPost(
  async (req, session) => {
    const id = session.account?.id;
    const b = await readBody<{ action?: string }>(req);
    if (id && b.action === 'seen') await markAllSeen(id);
    return jsonResponse({ ok: true });
  },
  { access: {} },
);
