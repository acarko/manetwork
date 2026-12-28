import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { ASSISTANT_ROLE, EVENTS_DEPARTMENT_ROLE, MANAGER_ROLE } from '@/features/auth/roles';
import { NotesError, createNote, deleteNote, listNotes, updateNote } from '@/features/notes/server/notes';

export const dynamic = 'force-dynamic';

// Notlar Asistan, Menajer ve Events Department rolüne açıktır; her kişi sadece kendi notlarını görür.
const access = { roles: [ASSISTANT_ROLE, MANAGER_ROLE, EVENTS_DEPARTMENT_ROLE] };

const fail = (err: unknown) => {
  if (err instanceof NotesError) return jsonResponse({ error: 'notes', message: err.message }, err.status);
  if ((err as { code?: string })?.code === '42P01') return jsonResponse({ error: 'notes', message: 'Not tablosu yok. sql/029_notlar.sql dosyasını Supabase SQL Editor\'de çalıştır.' }, 503);
  throw err;
};

/** GET → bu kişinin notları (sabitlenenler önce, sonra en son düzenlenen) */
export const GET = authGet(
  async (_req, session) => {
    try {
      return jsonResponse(await listNotes(session.account!));
    } catch (err) {
      return fail(err);
    }
  },
  { access },
);

/** POST { action: 'create' | 'update' | 'delete', ... } */
export const POST = authPost(
  async (req, session) => {
    try {
      const a = session.account!;
      const b = (await readBody<Record<string, unknown>>(req)) as Record<string, unknown>;
      if (b.action === 'create') return jsonResponse({ ok: true, note: await createNote(a, b) });
      if (b.action === 'update') await updateNote(a, b);
      else if (b.action === 'delete') await deleteNote(a, b.id);
      else return jsonResponse({ error: 'notes', message: 'Geçersiz istek.' }, 400);
      return jsonResponse({ ok: true });
    } catch (err) {
      return fail(err);
    }
  },
  { access },
);
