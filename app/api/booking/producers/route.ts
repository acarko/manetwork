import { jsonResponse } from '@/lib/http';
import { authGet } from '@/lib/route';
import { listProducerAccounts } from '@/features/booking/server/producers';

export const dynamic = 'force-dynamic';

/** GET → { producers: [{ id, name }] } — giriş yapmış herkes görebilir. */
export const GET = authGet(async () => jsonResponse({ producers: await listProducerAccounts() }), { access: {} });
