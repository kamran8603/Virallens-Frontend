'use client';

import { useState } from 'react';
import { api, errorMessage, type Profile } from '../api';

export function ProfileCard({ profile, onSignOut }: { profile: Profile; onSignOut: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await api.logout();
      onSignOut();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="profile-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="profile-title" className="heading">Profile</h2>
        <button type="button" className="btn" disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
      </div>
      <dl className="mt-3 text-sm">
        <dt className="text-slate-600">User ID</dt>
        <dd className="mt-1 break-all font-mono">{profile.userId}</dd>
      </dl>
      {error && <p role="alert" className="error mt-3">{error}</p>}
    </section>
  );
}
