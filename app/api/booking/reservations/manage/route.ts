import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { PERM } from '@/features/auth/roles';
import { ReservationError, approveReservation, deleteReservation, listActiveReservations, saveReservation } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

const manage = { permission: PERM.accessView };

const handle = (fn: (req: Request, name: { id: string; name: string }) => Promise<Response>) =>
  async (req: Request, session: { account: { id: string; firstName: string; lastName: string } | null }) => {
    if (!session.account) return jsonResponse({ error: 'no_session' }, 401);
    try {
      return await fn(req, { id: session.account.id, name: `${session.account.firstName} ${session.account.lastName}`.trim() });
    } catch (err) {
      if (err instanceof ReservationError) return jsonResponse({ error: 'reservation', message: err.message }, err.status);
      throw err;
    }
  };

/** GET → { reservations } — aktif (bitmemiş) rezervasyonlar. Yönetim (access.view) ya da "*" */
export const GET = authGet(handle(async () => jsonResponse({ reservations: await listActiveReservations('all') })), { access: manage });

/** POST { action: 'save' | 'delete' | 'approve', … } — save: id yoksa elle ekler, varsa düzenler. */
export const POST = authPost(
  handle(async (req, actor) => {
    const b = await readBody<Record<string, unknown> & { action?: string }>(req);
    if (b.action === 'save') await saveReservation(b, actor, b.id);
    else if (b.action === 'delete') await deleteReservation(b.id, actor);
    else if (b.action === 'approve') await approveReservation(b.id, actor);
    else throw new ReservationError('Bilinmeyen işlem.');
    return jsonResponse({ ok: true });
  }),
  { access: manage },
);
