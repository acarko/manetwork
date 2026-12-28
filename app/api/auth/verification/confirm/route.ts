import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { buildLoginState, confirmVerificationCode } from '@/features/auth/server/flow';
import { readSession } from '@/features/auth/server/session';

export const dynamic = 'force-dynamic';

/** Step 3 — a correct code creates the account and finishes the sign-in. */
export const POST = authPost(async (req, session) => {
  const { code } = await readBody<{ code: string }>(req);
  await confirmVerificationCode(session, typeof code === 'string' ? code : '');
  return jsonResponse({ state: await buildLoginState(await readSession()) });
});
