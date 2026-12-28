import type { Metadata } from 'next';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { getAuthState } from '@/features/auth/server/session';
import { loadRoleLabels } from '@/features/auth/server/roles';
import { AccountView } from '@/features/account/AccountView';

export const metadata: Metadata = { title: 'Hesap' };

export default async function AccountPage() {
  const { session } = await getAuthState();
  const roleLabels = await loadRoleLabels(session?.character?.roles ?? []).catch(() => ({}));
  return (
    <RequireAuth from="/account">
      <AccountView roleLabels={roleLabels} />
    </RequireAuth>
  );
}
