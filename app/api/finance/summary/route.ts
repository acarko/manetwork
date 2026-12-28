import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { FINANCE_ROLE } from '@/features/auth/roles';
import { getFinanceSummary } from '@/features/finance/server/summary';

export const dynamic = 'force-dynamic';

/** GET /api/finance/summary → Finans genel bakış özeti (Finans rolü ya da "*") */
export const GET = authGet(async () => jsonResponse(await getFinanceSummary()), { access: { roles: [FINANCE_ROLE] } });
