import { jsonResponse } from '@/lib/http';
import { authPost, readBody } from '@/lib/route';
import { AuthFlowError } from '@/features/auth/server/flow';
import { WEBDEV_PERM } from '@/features/webdev/types';
import { resetSiteText, saveSiteText } from '@/features/webdev/server/texts';

export const dynamic = 'force-dynamic';

type Body = Record<string, unknown> & { action?: string };

/** POST /api/webdev/texts  { action: 'save' | 'reset', scope, original, text?, href? } — webdev.manage ("*" de geçer). */
export const POST = authPost(
  async (req, session) => {
    const b = await readBody<Body>(req);
    switch (b.action) {
      case 'save':
        await saveSiteText(session.account!.id, { scope: b.scope, original: b.original, text: b.text, href: b.href });
        break;
      case 'reset':
        await resetSiteText({ scope: b.scope, original: b.original });
        break;
      default:
        throw new AuthFlowError('invalid_request', 400);
    }
    return jsonResponse({ ok: true });
  },
  { access: { permission: WEBDEV_PERM.manage } },
);
