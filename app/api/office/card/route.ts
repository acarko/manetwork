import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { OFFICE_ROLES } from '@/features/auth/roles';
import { getCard, saveCard } from '@/features/office/server/office';

export const dynamic = 'force-dynamic';

/** GET /api/office/card → tanımlı kart görselinin linki (yoksa null). */
export const GET = authGet(async (_req, session) => jsonResponse(await getCard(session.account!.id)), { access: { roles: OFFICE_ROLES } });

/** POST /api/office/card  { imageUrl } — kartı ilk kez tanımlar ya da yeniler. */
export const POST = authPost(
  async (req, session) => {
    const b = await readBody<{ imageUrl?: unknown }>(req);
    return jsonResponse(await saveCard(session.account!.id, b.imageUrl));
  },
  { access: { roles: OFFICE_ROLES } },
);
