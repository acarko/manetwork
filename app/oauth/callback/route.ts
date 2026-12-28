import { timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ConfigError } from '@/lib/env';
import { isSecureOrigin, noStore, oauthRedirectUri, safeReturnPath, siteOrigin } from '@/lib/http';
import { createSession, destroySession } from '@/features/auth/server/session';
import { exchangeCode, fetchUcpUser } from '@/features/auth/server/ucp';

export const dynamic = 'force-dynamic';

const sameString = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Steps 2–4 — UCP sends the browser back here with ?code. We trade it for the user and open a session. */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const params = new URL(req.url).searchParams;
  const jar = await cookies();

  const expectedState = jar.get('macorp_oauth_state')?.value;
  const from = safeReturnPath(jar.get('macorp_oauth_from')?.value);
  jar.delete('macorp_oauth_state');
  jar.delete('macorp_oauth_from');

  const back = (error?: string) => {
    const url = new URL('/login', origin);
    if (error) url.searchParams.set('error', error);
    if (from) url.searchParams.set('from', from);
    return NextResponse.redirect(url, { headers: noStore });
  };

  if (params.get('error')) return back('ucp_denied');

  const code = params.get('code');
  const state = params.get('state');
  if (!code) return back('oauth_failed');
  // `state` ties the callback to the browser that started the sign-in (CSRF protection).
  if (!expectedState || !state || !sameString(state, expectedState)) return back('oauth_state');

  try {
    const token = await exchangeCode(code, oauthRedirectUri(req));
    const user = await fetchUcpUser(token);

    await query(
      `INSERT INTO ucp_users (id, username, ucp_role) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET username = EXCLUDED.username, ucp_role = EXCLUDED.ucp_role, last_login_at = now()`,
      [user.id, user.username, user.role],
    );

    await destroySession(); // drop any older session on this browser
    await createSession(user.id, user.characters, isSecureOrigin(origin));
    return back();
  } catch (err) {
    if (err instanceof ConfigError) return back('not_configured');
    console.error('[oauth] callback failed', err);
    return back('oauth_failed');
  }
}
