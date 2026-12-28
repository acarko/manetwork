import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { listBusySlots } from '@/features/booking/server/reservations';

export const dynamic = 'force-dynamic';

/** GET → { slots } — giriş yapmış herkes onaylanmış rezervasyonların dolu saatlerini görür (kişi bilgisi yok). */
export const GET = authGet(async () => jsonResponse({ slots: await listBusySlots() }), { access: {} });
