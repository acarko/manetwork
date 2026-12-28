import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { buildLoginState, selectCharacter } from '@/features/auth/server/flow';
import { readSession } from '@/features/auth/server/session';

export const dynamic = 'force-dynamic';

/** Step 2 — choose the acting character (`characterId: null` goes back to the list). */
export const POST = authPost(async (req, session) => {
  const { characterId } = await readBody<{ characterId: string | null }>(req);
  await selectCharacter(session, characterId === null || characterId === undefined ? null : String(characterId));
  return jsonResponse({ state: await buildLoginState(await readSession()) });
});
