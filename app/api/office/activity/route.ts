import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { OFFICE_ROLES, PERM } from '@/features/auth/roles';
import { assertAccess } from '@/features/auth/server/access';
import { getActivity } from '@/features/office/server/office';

export const dynamic = 'force-dynamic';

/**
 * GET /api/office/activity?scope=me|all|<hesap id>&period=today|7d|30d|all
 *   me   → kendi verin (Çalışan rolü)
 *   all / <hesap id> → yönetim görünümü (access.view; "*" geçer), çalışan listesiyle birlikte
 */
export const GET = authGet(
  async (req, session) => {
    const params = new URL(req.url).searchParams;
    const scope = params.get('scope') ?? 'me';
    const period = params.get('period');
    if (scope === 'me') {
      assertAccess(session, { roles: OFFICE_ROLES });
      return jsonResponse(await getActivity({ accountId: session.account!.id, period, withPeople: false }));
    }
    assertAccess(session, { permission: PERM.accessView });
    return jsonResponse(await getActivity({ accountId: scope === 'all' ? null : scope, period, withPeople: true }));
  },
  { access: {} },
);
