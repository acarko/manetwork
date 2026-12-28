import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { buildLoginState, sendVerificationCode } from '@/features/auth/server/flow';
import { readSession } from '@/features/auth/server/session';

export const dynamic = 'force-dynamic';

/** Step 3 — mail a verification code to the SanMail address (also used for "resend"). */
export const POST = authPost(async (req, session) => {
  const { email } = await readBody<{ email: string }>(req);
  await sendVerificationCode(session, typeof email === 'string' ? email : '');
  return jsonResponse({ state: await buildLoginState(await readSession()) });
});
