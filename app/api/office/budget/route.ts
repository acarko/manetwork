import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { OFFICE_ROLES } from '@/features/auth/roles';
import { BudgetError, createRequest, listMyRequests } from '@/features/finance/server/budget';

export const dynamic = 'force-dynamic';

const access = { roles: OFFICE_ROLES };

/** GET → çalışanın kendi bütçe talepleri */
export const GET = authGet(async (_req, session) => jsonResponse({ requests: await listMyRequests(session.account!.id) }), { access });

/** POST { title, description, amount } → yeni talep */
export const POST = authPost(
  async (req, session) => {
    try {
      const a = session.account!;
      await createRequest(a.id, `${a.firstName} ${a.lastName}`.trim(), await readBody(req));
      return jsonResponse({ ok: true });
    } catch (err) {
      if (err instanceof BudgetError) return jsonResponse({ error: 'budget', message: err.message }, err.status);
      throw err;
    }
  },
  { access },
);
