'use client';

import { useState, type FormEvent } from 'react';
import { api, errorMessage, type Profile } from '../api';

export function AuthForm({ onSignIn }: { onSignIn: (profile: Profile) => void }) {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get('name') ?? '').trim();
    const credentials = { email: String(fields.get('email') ?? '').trim(), password: String(fields.get('password') ?? '') };
    setError('');
    setNotice('');
    if (signup && !name) {
      setError('Enter your name.');
      form.querySelector<HTMLInputElement>('[name="name"]')?.focus();
      return;
    }

    setEmail(credentials.email);
    setBusy(true);
    try {
      if (signup) {
        await api.signup({ ...credentials, name });
        form.reset();
        setSignup(false);
        setNotice('Account created. Sign in to continue.');
        return;
      }
      await api.login(credentials);
      const profile = await api.profile();
      if (!profile) throw new Error('Your session could not be verified. Please try signing in again.');
      onSignIn(profile);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="mb-5 text-xl font-semibold">{signup ? 'Create account' : 'Sign in'}</h2>
      <form key={String(signup)} className="space-y-4" onSubmit={authenticate} aria-busy={busy}>
        <fieldset disabled={busy} className="space-y-4">
          {signup && <label className="label">Name<input name="name" className="field" autoComplete="name" required /></label>}
          <label className="label">Email<input name="email" className="field" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
          <label className="label">Password<input name="password" className="field" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required /></label>
          {error && <p role="alert" className="error">{error}</p>}
          {notice && <p role="status" className="text-sm text-teal-800">{notice}</p>}
          <button className="primary w-full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
        </fieldset>
      </form>
      <button type="button" disabled={busy} className="mt-5 text-sm font-medium text-teal-800 underline underline-offset-4" onClick={() => {
        setSignup(!signup);
        setError('');
        setNotice('');
      }}>
        {signup ? 'Already registered? Sign in' : 'New here? Create an account'}
      </button>
    </>
  );
}
