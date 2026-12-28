import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ConfigError } from '@/lib/env';
import { isSecureOrigin, noStore, oauthRedirectUri, safeReturnPath, siteOrigin } from '@/lib/http';
import { authorizeUrl } from '@/features/auth/server/ucp';

export const dynamic = 'force-dynamic';

/** Step 1 — sends the browser to the UCP consent screen. */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const from = safeReturnPath(new URL(req.url).searchParams.get('from'));

  try {
    const state = randomBytes(24).toString('base64url');
    const jar = await cookies();
    const opts = { httpOnly: true, sameSite: 'lax' as const, secure: isSecureOrigin(origin), path: '/', maxAge: 600 };
    jar.set('macorp_oauth_state', state, opts);
    if (from) jar.set('macorp_oauth_from', from, opts);
    else jar.delete('macorp_oauth_from');

    return NextResponse.redirect(authorizeUrl(oauthRedirectUri(req), state), { headers: noStore });
  } catch (err) {
    if (!(err instanceof ConfigError)) console.error('[oauth] authorize failed', err);
    return NextResponse.redirect(`${origin}/login?error=${err instanceof ConfigError ? 'not_configured' : 'oauth_failed'}`);
  }
}
