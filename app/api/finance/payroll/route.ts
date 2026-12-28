import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { FINANCE_ROLE } from '@/features/auth/roles';
import { PayrollError, listPayroll, payEmployees, saveEntries } from '@/features/finance/server/payroll';

export const dynamic = 'force-dynamic';
// Toplu ödemede her kişi için Fleeca'ya sırayla istek atılır.
export const maxDuration = 60;

const access = { roles: [FINANCE_ROLE] };

/** PayrollError → temiz JSON; diğer hatalar authGet/authPost'a kalır. */
const handle = (fn: (req: Request, accountId: string, actorName: string) => Promise<Response>) => async (req: Request, session: { account: { id: string; firstName: string; lastName: string } | null }) => {
  try {
    const a = session.account!;
    return await fn(req, a.id, `${a.firstName} ${a.lastName}`.trim());
  } catch (err) {
    if (err instanceof PayrollError) return jsonResponse({ error: 'payroll', message: err.message }, err.status);
    throw err;
  }
};

/** GET → { mode, employees } (Finans rolü ya da "*") */
export const GET = authGet(async (req, session) => handle(async () => jsonResponse(await listPayroll()))(req, session), { access });

/** POST { action: 'save' | 'pay', items: [...] } */
export const POST = authPost(
  async (req, session) =>
    handle(async (r, accountId, actorName) => {
      const b = await readBody<{ action?: string; items?: unknown }>(r);
      if (b.action === 'save') {
        await saveEntries(b.items);
        return jsonResponse({ ok: true });
      }
      if (b.action === 'pay') return jsonResponse({ results: await payEmployees(b.items, accountId, actorName) });
      throw new PayrollError('Bilinmeyen işlem.');
    })(req, session),
  { access },
);
