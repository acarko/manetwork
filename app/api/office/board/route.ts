import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { BoardError, addNote, createEvent, deleteEvent, deleteNote, listBoard, updateEvent } from '@/features/office/server/board';

export const dynamic = 'force-dynamic';

const fail = (err: unknown) => {
  if (err instanceof BoardError) return jsonResponse({ error: err.status === 403 ? 'forbidden' : 'board', message: err.message }, err.status);
  if ((err as { code?: string })?.code === '42P01') return jsonResponse({ error: 'board', message: 'Pano tabloları yok. sql/019_pano.sql dosyasını Supabase SQL Editor\'de çalıştır.' }, 503);
  throw err;
};

/** GET ?from=YYYY-MM-DD&to=YYYY-MM-DD → bu kişinin görebildiği olaylar + notlar */
export const GET = authGet(
  async (req, session) => {
    try {
      const url = new URL(req.url);
      return jsonResponse(await listBoard(session.account!, url.searchParams.get('from'), url.searchParams.get('to'), url.searchParams.get('scope')));
    } catch (err) {
      return fail(err);
    }
  },
  { access: {} },
);

/** POST { action: 'create' | 'update' | 'delete' | 'note' | 'deleteNote', ... } */
export const POST = authPost(
  async (req, session) => {
    try {
      const a = session.account!;
      const b = (await readBody<Record<string, unknown>>(req)) as Record<string, unknown>;
      if (b.action === 'create') await createEvent(a, b);
      else if (b.action === 'update') await updateEvent(a, b);
      else if (b.action === 'delete') await deleteEvent(a, b.id);
      else if (b.action === 'note') await addNote(a, b.eventId, b.text);
      else if (b.action === 'deleteNote') await deleteNote(a, b.id);
      else return jsonResponse({ error: 'board', message: 'Geçersiz istek.' }, 400);
      return jsonResponse({ ok: true });
    } catch (err) {
      return fail(err);
    }
  },
  { access: {} },
);
