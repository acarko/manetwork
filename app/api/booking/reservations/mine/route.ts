import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { ReservationError, cancelOwnReservation, listMyReservations, saveOwnReservation } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

/** GET → { active, past } — giriş yapmış kişinin kendi oluşturduğu rezervasyonlar. */
export const GET = authGet(
  async (_req, session) => {
    if (!session.account) return jsonResponse({ error: 'no_session' }, 401);
    return jsonResponse(await listMyReservations(session.account.id));
  },
  { access: {} },
);

/** POST { action: 'save' | 'cancel', id, … } — kişi yalnızca kendi aktif rezervasyonunu düzenler ya da iptal eder. */
export const POST = authPost(
  async (req, session) => {
    if (!session.account) return jsonResponse({ error: 'no_session' }, 401);
    const actor = { id: session.account.id, name: `${session.account.firstName} ${session.account.lastName}`.trim() };
    try {
      const b = await readBody<Record<string, unknown> & { action?: string }>(req);
      if (b.action === 'save') await saveOwnReservation(b, actor, b.id);
      else if (b.action === 'cancel') await cancelOwnReservation(b.id, actor);
      else throw new ReservationError('Bilinmeyen işlem.');
      return jsonResponse({ ok: true });
    } catch (err) {
      if (err instanceof ReservationError) return jsonResponse({ error: 'reservation', message: err.message }, err.status);
      throw err;
    }
  },
  { access: {} },
);
