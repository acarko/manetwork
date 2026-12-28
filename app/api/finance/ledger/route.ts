import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { FINANCE_ROLE } from '@/features/auth/roles';
import { LedgerError, createEntry, deleteEntry, getLedger, updateEntry } from '@/features/finance/server/ledger';

export const dynamic = 'force-dynamic';

const access = { roles: [FINANCE_ROLE] };

/** GET /api/finance/ledger?page=1&size=20|50|100 → muhasebe kayıtları (önce yeni Fleeca hareketleri alınır). */
export const GET = authGet(
  async (req) => {
    const u = new URL(req.url);
    return jsonResponse(await getLedger(u.searchParams.get('page'), u.searchParams.get('size')));
  },
  { access },
);

/** POST { action: 'create' | 'update' | 'delete', … } */
export const POST = authPost(
  async (req, session) => {
    try {
      const a = session.account!;
      const name = `${a.firstName} ${a.lastName}`.trim();
      const b = await readBody<Record<string, unknown> & { action?: string }>(req);
      switch (b.action) {
        case 'create': await createEntry(b, a.id, name); break;
        case 'update': await updateEntry(b, name); break;
        case 'delete': await deleteEntry(b, name); break;
        default: throw new LedgerError('Bilinmeyen işlem.');
      }
      return jsonResponse({ ok: true });
    } catch (err) {
      if (err instanceof LedgerError) return jsonResponse({ error: 'ledger', message: err.message }, err.status);
      throw err;
    }
  },
  { access },
);
