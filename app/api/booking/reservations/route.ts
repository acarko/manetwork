import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { FleecaError } from '@/lib/fleeca';
import { PRODUCER_ROLE } from '@/features/auth/roles';
import { ReservationError, createReservation } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

/** POST { date, startHour, hours, studioId, sessionTypes, producerId?, producerName?, artistNames } — giriş yapmış hesap rezervasyon oluşturur. */
export const POST = authPost(
  async (req, session) => {
    if (!session.account) return jsonResponse({ error: 'no_session' }, 401);
    try {
      const b = await readBody<Record<string, unknown>>(req);
      // Prodüktör rolündekiler ofis panelinden ödemesiz rezervasyon açar; diğer herkes ücretliyse ödemeye yönlenir.
      const pay = !session.account.roles.includes(PRODUCER_ROLE);
      const { paymentLink } = await createReservation(b, { id: session.account.id, name: `${session.account.firstName} ${session.account.lastName}`.trim() }, pay);
      return jsonResponse({ ok: true, paymentLink });
    } catch (err) {
      if (err instanceof ReservationError) return jsonResponse({ error: 'reservation', message: err.message }, err.status);
      if (err instanceof FleecaError) return jsonResponse({ error: 'reservation', message: 'Ödeme sistemine şu an ulaşılamıyor, birazdan tekrar dene.' }, err.status);
      throw err;
    }
  },
  { access: {} },
);
