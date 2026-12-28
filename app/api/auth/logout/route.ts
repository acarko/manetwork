import { jsonResponse } from '@/lib/http';
import { authPost } from '@/lib/route';
import { destroySession } from '@/features/auth/server/session';

export const dynamic = 'force-dynamic';

export const POST = authPost(
  async () => {
    await destroySession();
    return jsonResponse({ ok: true });
  },
  { needsSession: false },
);
