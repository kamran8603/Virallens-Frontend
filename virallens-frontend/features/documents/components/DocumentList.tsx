'use client';

import { useState } from 'react';
import type { DocumentRecord } from '../api';
import { DocumentUpload } from './DocumentUpload';

const statusLabels: Record<string, string> = {
  pending: 'Pending', processing: 'Processing', completed: 'Completed', failed: 'Failed',
};

export function DocumentList({ documents, loading, error, action, onRefresh, onReplace, onDelete }: {
  documents: DocumentRecord[];
  loading: boolean;
  error: string;
  action: string;
  onRefresh: () => void;
  onReplace: (id: string, file: File) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [confirmId, setConfirmId] = useState('');
  const [replaceId, setReplaceId] = useState('');
  const busy = loading || !!action;

  return (
    <div className="mt-6 border-t border-slate-200 pt-4" aria-busy={loading}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Uploaded PDFs</h3>
        <button type="button" className="btn" disabled={busy} onClick={onRefresh}>{error ? 'Retry' : 'Refresh'}</button>
      </div>
      {loading && <p role="status" className="mt-3 text-sm text-slate-600">Loading documents…</p>}
      {error && <p role="alert" className="error mt-3">{error}</p>}
      {!loading && !error && !documents.length && <p className="mt-3 text-sm text-slate-600">No PDFs uploaded yet.</p>}
      {documents.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-200">
          {documents.map(document => (
            <li key={document._id} className="space-y-2 py-3">
              <p className="break-words text-sm font-medium">{document.fileName}</p>
              <p className="text-sm text-slate-600">
                {document.fileSize.toLocaleString()} bytes · {statusLabels[document.status ?? ''] ?? 'Status unavailable'}
              </p>
              {confirmId === document._id ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn text-red-700" disabled={busy} onClick={async () => {
                    if (await onDelete(document._id)) setConfirmId('');
                  }}>{action === document._id ? 'Deleting…' : 'Confirm deletion'}</button>
                  <button type="button" className="btn" disabled={!!action} onClick={() => setConfirmId('')}>Cancel</button>
                </div>
              ) : replaceId === document._id && document.status === 'completed' ? (
                <>
                  <DocumentUpload replacing disabled={busy} uploading={action === 'replace:' + document._id}
                    onUpload={async file => {
                      const replaced = await onReplace(document._id, file);
                      if (replaced) setReplaceId('');
                      return replaced;
                    }} />
                  <button type="button" className="btn" disabled={!!action} onClick={() => setReplaceId('')}>Cancel</button>
                </>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {document.status === 'completed' && (
                    <button type="button" className="btn" disabled={busy} onClick={() => {
                      setConfirmId('');
                      setReplaceId(document._id);
                    }}>Replace PDF</button>
                  )}
                  <button type="button" className="btn" disabled={busy} aria-label={`Delete ${document.fileName}`}
                    onClick={() => {
                      setReplaceId('');
                      setConfirmId(document._id);
                    }}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
