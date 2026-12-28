import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { FINANCE_ROLE } from '@/features/auth/roles';
import { BudgetError, decideRequest, listAllRequests } from '@/features/finance/server/budget';

export const dynamic = 'force-dynamic';

const access = { roles: [FINANCE_ROLE] };

/** GET → tüm bütçe talepleri (Finans rolü ya da "*") */
export const GET = authGet(async () => jsonResponse({ requests: await listAllRequests() }), { access });

/** POST { id, decision: 'approve' | 'reject', note } */
export const POST = authPost(
  async (req, session) => {
    try {
      const a = session.account!;
      await decideRequest(a.id, `${a.firstName} ${a.lastName}`.trim(), await readBody(req));
      return jsonResponse({ ok: true });
    } catch (err) {
      if (err instanceof BudgetError) return jsonResponse({ error: 'budget', message: err.message }, err.status);
      throw err;
    }
  },
  { access },
);
