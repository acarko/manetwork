import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { PERM } from '@/features/auth/roles';
import { RoomError, deleteRoom, getGeneralRules, listRoomLabels, listRooms, saveGeneralRules, saveRoom, saveRoomRules } from '@/features/booking/server/rooms';

export const dynamic = 'force-dynamic';

const manage = { permission: PERM.accessView };

const handle = (fn: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await fn(req);
  } catch (err) {
    if (err instanceof RoomError) return jsonResponse({ error: 'room', message: err.message }, err.status);
    throw err;
  }
};

/** GET → { rooms, labels, generalRules } — giriş yapmış herkes odaları görebilir (rezervasyon akışı kullanır). */
export const GET = authGet(handle(async () => jsonResponse({ rooms: await listRooms(), labels: await listRoomLabels(), generalRules: await getGeneralRules() })), { access: {} });

/** POST { action: 'save' | 'delete' | 'rules' | 'roomRules', … } — Yönetim (access.view) ya da "*" */
export const POST = authPost(
  handle(async (req) => {
    const b = await readBody<Record<string, unknown> & { action?: string }>(req);
    if (b.action === 'save') await saveRoom(b);
    else if (b.action === 'delete') await deleteRoom(b.id);
    else if (b.action === 'rules') await saveGeneralRules(b);
    else if (b.action === 'roomRules') await saveRoomRules(b);
    else throw new RoomError('Bilinmeyen işlem.');
    return jsonResponse({ ok: true });
  }),
  { access: manage },
);
