import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { PRODUCER_ROLE } from '@/features/auth/roles';
import { listActiveReservations } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

/** GET → { reservations } — Yapımcı rolü (ya da "*") aktif rezervasyonları yalnızca görür. Düzenleme/silme yok. İletişim numarası yalnızca yapımcı olarak kendisinin seçildiği rezervasyonlarda gelir. */
export const GET = authGet(async (_req, session) => jsonResponse({ reservations: await listActiveReservations({ viewerId: session.account?.id ?? '' }) }), { access: { roles: [PRODUCER_ROLE] } });
