import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginView } from '@/features/auth/LoginView';
import { buildLoginState } from '@/features/auth/server/flow';
import { readSession } from '@/features/auth/server/session';
import { safeReturnPath } from '@/lib/http';

export const metadata: Metadata = { title: 'Sanatçı girişi' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ from?: string; error?: string }> }) {
  const { from, error } = await searchParams;
  const returnTo = safeReturnPath(from);

  const state = await buildLoginState(await readSession());
  if (state.step === 'ready') redirect(returnTo ?? '/account');

  return <LoginView initial={state} returnTo={returnTo} urlError={error} />;
}
