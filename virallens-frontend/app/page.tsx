'use client';

import { useCallback } from 'react';
import { AuthForm } from '../features/auth/components/AuthForm';
import { useSession } from '../features/auth/useSession';
import { Workspace } from './Workspace';

export default function Home() {
  const { session, setSession, retry } = useSession();
  const signOut = useCallback(() => setSession({ status: 'guest' }), [setSession]);

  if (session.status === 'signed-in') {
    return <Workspace profile={session.profile} onSignOut={signOut} />;
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <section className="panel w-full max-w-sm">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Chat With Your Documents</h1>
        </header>
        {session.status === 'loading' && <p role="status" className="text-sm text-slate-600">Checking your session…</p>}
        {session.status === 'error' && (
          <div className="space-y-4">
            <p role="alert" className="error">Could not check your session. {session.message}</p>
            <button type="button" className="btn" onClick={retry}>Retry</button>
          </div>
        )}
        {session.status === 'guest' && <AuthForm onSignIn={profile => setSession({ status: 'signed-in', profile })} />}
      </section>
    </main>
  );
}
