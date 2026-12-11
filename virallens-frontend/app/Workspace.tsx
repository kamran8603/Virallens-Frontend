'use client';

import { ProfileCard } from '../features/auth/components/ProfileCard';
import type { Profile } from '../features/auth/api';
import { ChatPanel } from '../features/chat/components/ChatPanel';
import { useDocuments } from '../features/documents/useDocuments';
import { DocumentList } from '../features/documents/components/DocumentList';
import { DocumentUpload } from '../features/documents/components/DocumentUpload';

export function Workspace({ profile, onSignOut }: { profile: Profile; onSignOut: () => void }) {
  const library = useDocuments(onSignOut);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Chat With Your Documents</h1>
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <ProfileCard profile={profile} onSignOut={onSignOut} />
          <section className="panel" aria-labelledby="documents-title">
            <h2 id="documents-title" className="heading">Documents</h2>
            <DocumentUpload disabled={library.loading || !!library.action} uploading={library.action === 'upload'} onUpload={library.upload} />
            {library.actionError && <p role="alert" className="error mt-3">{library.actionError}</p>}
            {library.notice && <p role="status" className="mt-3 text-sm text-teal-800">{library.notice}</p>}
            <DocumentList documents={library.documents} loading={library.loading} error={library.listError}
              action={library.action} onRefresh={library.refresh} onReplace={library.replace} onDelete={library.remove} />
          </section>
        </div>
        <ChatPanel documents={library.documents} loading={library.loading} documentError={library.listError} onSessionExpired={onSignOut} />
      </div>
    </main>
  );
}
