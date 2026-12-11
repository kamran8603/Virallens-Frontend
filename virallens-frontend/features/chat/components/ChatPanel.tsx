'use client';

import { useState } from 'react';
import { ApiError, errorMessage } from '../../../lib/api';
import type { DocumentRecord } from '../../documents/api';
import { askQuestion, type ChatReply } from '../api';
import { ChatComposer } from './ChatComposer';

type Exchange = ChatReply & { question: string };

function Answer({ exchange, index }: { exchange: Exchange; index: number }) {
  const sourceIds = new Set(exchange.sources.map(source => source.sourceId));

  return (
    <>
      <p className="whitespace-pre-wrap break-words text-sm">
        {exchange.answer.split(/(\[\d+(?:\s*,\s*\d+)*\])/g).map((part, partIndex) => {
          const ids = part.slice(1, -1).split(',').map(Number);
          if (!part.startsWith('[') || !ids.every(id => sourceIds.has(id))) return part;
          return (
            <span key={partIndex}>[
              {ids.map((id, position) => (
                <span key={position}>
                  {position > 0 && ', '}
                  <a className="text-teal-800 underline" href={'#source-' + index + '-' + id}
                    aria-label={'Source ' + id}>{id}</a>
                </span>
              ))}]
            </span>
          );
        })}
      </p>
      {exchange.sources.length > 0 && (
        <div className="mt-3 border-t border-slate-200 pt-2 text-sm">
          <p className="font-medium">Sources</p>
          <ul className="mt-1 space-y-1 text-slate-600">
            {exchange.sources.map(source => (
              <li key={source.sourceId} id={'source-' + index + '-' + source.sourceId}
                tabIndex={-1} className="break-words">
                [{source.sourceId}] {source.fileName}, page {source.pageNumber}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function ChatPanel({ documents, loading, documentError, onSessionExpired }: {
  documents: DocumentRecord[];
  loading: boolean;
  documentError: string;
  onSessionExpired: () => void;
}) {
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const canAsk = documents.some(document => document.status === 'completed');
  const emptyMessage = canAsk ? 'Ask a question to start the conversation.'
    : loading ? 'Loading documents...' : documentError ? 'Refresh the document list to start chatting.'
    : 'Upload and process a PDF to start chatting.';

  async function send() {
    const submitted = question.trim();
    if (!canAsk || sending || !submitted) return;
    setSending(true);
    setError('');
    try {
      const reply = await askQuestion(submitted);
      setExchanges(current => [...current, { question: submitted, ...reply }]);
      setQuestion('');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSessionExpired();
      else setError(errorMessage(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="chat-title">
      <h2 id="chat-title" className="heading">Document chat</h2>
      <p id="chat-scope" className="mt-4 text-sm text-slate-600">
        Chat searches across your processed PDFs. New and replaced PDFs may take a moment to appear in search.
      </p>
      <div className="my-5 min-h-48 rounded-xl border border-slate-200 bg-slate-50 p-5"
        role="log" aria-label="Conversation">
        {exchanges.length ? (
          <ol className="space-y-4">
            {exchanges.map((exchange, index) => (
              <li key={index} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <p className="whitespace-pre-wrap break-words text-sm font-semibold">{exchange.question}</p>
                <Answer exchange={exchange} index={index} />
              </li>
            ))}
          </ol>
        ) : !sending && <p className="text-center text-sm text-slate-600">{emptyMessage}</p>}
        {sending && <p role="status" className="mt-3 text-sm text-slate-600">Searching your documents...</p>}
      </div>
      {error && <p role="alert" className="error mb-3">{error}</p>}
      <ChatComposer question={question} onChange={setQuestion} onSend={send} canAsk={canAsk} sending={sending} />
    </section>
  );
}
