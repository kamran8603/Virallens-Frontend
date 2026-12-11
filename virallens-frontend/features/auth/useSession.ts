'use client';

import { useEffect, useState } from 'react';
import { api, errorMessage, type Profile } from './api';

type Session =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'error'; message: string }
  | { status: 'signed-in'; profile: Profile };

export function useSession() {
  const [session, setSession] = useState<Session>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api.profile().then(profile => {
      if (active) setSession(profile ? { status: 'signed-in', profile } : { status: 'guest' });
    }).catch(error => {
      if (active) setSession({ status: 'error', message: errorMessage(error) });
    });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setSession({ status: 'loading' });
    setAttempt(value => value + 1);
  }

  return { session, setSession, retry };
}
