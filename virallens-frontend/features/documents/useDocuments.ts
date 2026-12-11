'use client';

import { useEffect, useState } from 'react';
import { ApiError, errorMessage } from '../../lib/api';
import { documentsApi, type DocumentRecord } from './api';

export function useDocuments(onSessionExpired: () => void) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [action, setAction] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    documentsApi.list().then(result => {
      if (active) setDocuments(result);
    }).catch(error => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) onSessionExpired();
      else setListError(errorMessage(error));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [attempt, onSessionExpired]);

  function refresh() {
    setLoading(true);
    setListError('');
    setAttempt(value => value + 1);
  }

  async function mutate(key: string, operation: () => Promise<void>) {
    if (action || loading) return false;
    setAction(key);
    setActionError('');
    setNotice('');
    try {
      await operation();
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSessionExpired();
      else setActionError(errorMessage(error));
      return false;
    } finally {
      setAction('');
    }
  }

  function upload(file: File) {
    return mutate('upload', async () => {
      const document = await documentsApi.upload(file);
      setDocuments(current => [document, ...current.filter(item => item._id !== document._id)]);
      setNotice('PDF uploaded.');
    });
  }

  function replace(id: string, file: File) {
    return mutate('replace:' + id, async () => {
      const updated = await documentsApi.replace(id, file);
      setDocuments(current => current.map(document => document._id === id ? updated : document));
      setNotice('PDF replaced.');
    });
  }

  function remove(id: string) {
    return mutate(id, async () => {
      await documentsApi.remove(id);
      setDocuments(current => current.filter(document => document._id !== id));
      setNotice('Document deleted.');
    });
  }

  return { documents, loading, listError, actionError, notice, action, refresh, upload, replace, remove };
}
