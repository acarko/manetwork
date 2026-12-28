import { jsonResponse } from '@/lib/http';
import { authGet, authPost, readBody } from '@/lib/route';
import { AuthFlowError } from '@/features/auth/server/flow';
import {
  assignRole,
  createPermission,
  createRole,
  deletePermission,
  deleteRole,
  getAccessOverview,
  grantRolePermission,
  listAccountRoles,
  listAccounts,
  removeRole,
  revokeRolePermission,
  updatePermission,
  updateRole,
} from '@/features/auth/server/accessAdmin';

export const dynamic = 'force-dynamic';

/** GET /api/admin/access → roles, permissions and the role↔permission matrix.
 *  GET ?accounts=1&q=… → account directory · GET ?accountId=… → that account's roles. */
export const GET = authGet(async (req, session) => {
  const params = new URL(req.url).searchParams;
  if (params.get('accounts')) return jsonResponse({ accounts: await listAccounts(session, params.get('q')) });
  const accountId = params.get('accountId');
  if (accountId) return jsonResponse({ roles: await listAccountRoles(session, accountId) });
  return jsonResponse(await getAccessOverview(session));
}, { access: {} });

type Body = Record<string, unknown> & { action?: string };

/**
 * POST /api/admin/access  { action, ...fields }
 *   permission.create | permission.update | permission.delete
 *   role.create | role.update | role.delete
 *   role.permission.grant | role.permission.revoke      (switch a permission on / off for a role)
 *   account.role.assign | account.role.remove           (an account can hold several roles)
 * Each action checks the caller's permissions itself ("*" passes all). Protected items behave as if they did not exist.
 */
export const POST = authPost(async (req, session) => {
  const b = await readBody<Body>(req);
  switch (b.action) {
    case 'permission.create': return jsonResponse(await createPermission(session, { key: b.key, description: b.description }));
    case 'permission.update': await updatePermission(session, { key: b.key, description: b.description }); break;
    case 'permission.delete': await deletePermission(session, { key: b.key }); break;
    case 'role.create': return jsonResponse(await createRole(session, { name: b.name, id: b.id, description: b.description }));
    case 'role.update': await updateRole(session, { id: b.id, name: b.name, description: b.description }); break;
    case 'role.delete': await deleteRole(session, { id: b.id }); break;
    case 'role.permission.grant': await grantRolePermission(session, { roleId: b.roleId, permission: b.permission }); break;
    case 'role.permission.revoke': await revokeRolePermission(session, { roleId: b.roleId, permission: b.permission }); break;
    case 'account.role.assign': await assignRole(session, { accountId: b.accountId, roleId: b.roleId }); break;
    case 'account.role.remove': await removeRole(session, { accountId: b.accountId, roleId: b.roleId }); break;
    default: throw new AuthFlowError('invalid_request', 400);
  }
  return jsonResponse({ ok: true });
}, { access: {} });
