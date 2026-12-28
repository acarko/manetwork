import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { CREATIVE_DEPARTMENT_ROLE } from '@/features/auth/roles';
import { ArtistError, deleteArtistProfile, listArtistProfiles, listArtistStudios, saveArtistProfile } from '@/features/content/server/artists';

export const dynamic = 'force-dynamic';

const access = { roles: [CREATIVE_DEPARTMENT_ROLE] };

/** ArtistError → temiz JSON; diğer hatalar authGet/authPost'a kalır. */
const handle = (fn: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await fn(req);
  } catch (err) {
    if (err instanceof ArtistError) return jsonResponse({ error: 'artist', message: err.message }, err.status);
    throw err;
  }
};

/** GET → { artists, studios } (Creative Department ya da "*") */
export const GET = authGet(
  handle(async () => jsonResponse({ artists: await listArtistProfiles(), studios: await listArtistStudios() })),
  { access },
);

/** POST { action: 'save' | 'delete', … } */
export const POST = authPost(
  handle(async (req) => {
    const b = await readBody<Record<string, unknown> & { action?: string }>(req);
    switch (b.action) {
      case 'save': await saveArtistProfile(b); break;
      case 'delete': await deleteArtistProfile(b.id); break;
      default: throw new ArtistError('Bilinmeyen işlem.');
    }
    return jsonResponse({ ok: true });
  }),
  { access },
);
