import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { OFFICE_ROLES } from '@/features/auth/roles';
import { getStatus, punch } from '@/features/office/server/office';

export const dynamic = 'force-dynamic';

/** GET /api/office/punch → içeride misin? */
export const GET = authGet(async (_req, session) => jsonResponse(await getStatus(session.account!.id)), { access: { roles: OFFICE_ROLES } });

/** POST /api/office/punch  { action: 'in' | 'out' } — giriş / çıkış kartı. */
export const POST = authPost(
  async (req, session) => {
    const b = await readBody<{ action?: unknown }>(req);
    return jsonResponse(await punch(session.account!.id, b.action));
  },
  { access: { roles: OFFICE_ROLES } },
);
