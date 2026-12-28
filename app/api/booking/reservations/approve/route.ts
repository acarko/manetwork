import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { PRODUCER_ROLE } from '@/features/auth/roles';
import { ReservationError, approveReservation } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

/** POST { id } — Yapımcı rolü, yapımcı olarak kendisinin yazıldığı rezervasyonu onaylar (tamamlandı olur). */
export const POST = authPost(
  async (req, session) => {
    if (!session.account) return jsonResponse({ error: 'no_session' }, 401);
    try {
      const b = await readBody<{ id?: string }>(req);
      await approveReservation(b.id, { id: session.account.id, name: `${session.account.firstName} ${session.account.lastName}`.trim() }, true);
      return jsonResponse({ ok: true });
    } catch (err) {
      if (err instanceof ReservationError) return jsonResponse({ error: 'reservation', message: err.message }, err.status);
      throw err;
    }
  },
  { access: { roles: [PRODUCER_ROLE] } },
);
