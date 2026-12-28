import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { CREATIVE_DEPARTMENT_ROLE } from '@/features/auth/roles';
import { ArtistError } from '@/features/content/server/artists';
import { deleteReleaseEntry, listReleaseArtists, listReleaseEntries, saveReleaseEntry, setReleaseHidden } from '@/features/content/server/releases';

export const dynamic = 'force-dynamic';

const access = { roles: [CREATIVE_DEPARTMENT_ROLE] };

const handle = (fn: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await fn(req);
  } catch (err) {
    if (err instanceof ArtistError) return jsonResponse({ error: 'release', message: err.message }, err.status);
    throw err;
  }
};

/** GET → { releases, artists } (Creative Department ya da "*") */
export const GET = authGet(
  handle(async () => jsonResponse({ releases: await listReleaseEntries(), artists: await listReleaseArtists() })),
  { access },
);

/** POST { action: 'save' | 'hide' | 'delete', … } */
export const POST = authPost(
  handle(async (req) => {
    const b = await readBody<Record<string, unknown> & { action?: string }>(req);
    switch (b.action) {
      case 'save': await saveReleaseEntry(b); break;
      case 'hide': await setReleaseHidden(b.id, b.hidden); break;
      case 'delete': await deleteReleaseEntry(b.id); break;
      default: throw new ArtistError('Bilinmeyen işlem.');
    }
    return jsonResponse({ ok: true });
  }),
  { access },
);
