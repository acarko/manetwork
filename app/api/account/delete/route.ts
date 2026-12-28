import { jsonResponse } from '@/lib/http';
import { authPost } from '@/lib/route';
import { tx } from '@/lib/db';
import { destroySession } from '@/features/auth/server/session';

export const dynamic = 'force-dynamic';

/** Deletes the signed-in character's account and everything that belongs to it. */
export const POST = authPost(
  async (_req, session) => {
    const account = session.account;
    if (!account) return jsonResponse({ error: 'no_account' }, 400);

    await tx(async (db) => {
      const del = async (table: string, sql: string, params: unknown[]) => {
        const { rows } = await db.query(`SELECT to_regclass($1) AS t`, [table]);
        if (rows[0]?.t) await db.query(sql, params);
      };
      // Rows that would only be detached (SET NULL) are removed too.
      await del('store_orders', `DELETE FROM store_orders WHERE account_id = $1`, [account.id]);
      await del('fleeca_payments', `DELETE FROM fleeca_payments WHERE account_id = $1`, [account.id]);
      await del('payroll_payments', `DELETE FROM payroll_payments WHERE account_id = $1`, [account.id]);
      await del('board_events', `DELETE FROM board_events WHERE created_by = $1`, [account.id]);
      await del('budget_requests', `DELETE FROM budget_requests WHERE account_id = $1`, [account.id]);
      await db.query(`DELETE FROM email_verifications WHERE ucp_character_id = $1`, [account.characterId]);
      await db.query(`DELETE FROM sessions WHERE account_id = $1 OR selected_character_id = $2`, [account.id, account.characterId]);
      // Roles, studio requests, office card and salary cascade from here.
      await db.query(`DELETE FROM accounts WHERE id = $1`, [account.id]);
    });

    await destroySession();
    return jsonResponse({ ok: true });
  },
  { access: {} },
);
