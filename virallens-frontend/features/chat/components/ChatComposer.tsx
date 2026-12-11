import type { FormEvent } from 'react';

export function ChatComposer({ question, onChange, onSend, canAsk, sending }: {
  question: string;
  onChange: (question: string) => void;
  onSend: () => void;
  canAsk: boolean;
  sending: boolean;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canAsk && !sending && question.trim()) onSend();
  }

  return (
    <form className="space-y-3" onSubmit={submit} aria-busy={sending}>
      <label className="label">
        Your question
        <textarea className="field resize-y" rows={3} disabled={!canAsk || sending}
          placeholder="Ask about your PDFs" aria-describedby="chat-scope"
          value={question} onChange={event => onChange(event.target.value)} required />
      </label>
      <button className="primary" disabled={!canAsk || sending || !question.trim()}>
        {sending ? 'Sending...' : 'Send question'}
      </button>
    </form>
  );
}
