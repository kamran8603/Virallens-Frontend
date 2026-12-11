'use client';

import { useId, useState, type FormEvent } from 'react';
import { maxPdfSize } from '../api';

export function DocumentUpload({ disabled, uploading, onUpload, replacing = false }: {
  disabled: boolean;
  uploading: boolean;
  replacing?: boolean;
  onUpload: (file: File) => Promise<boolean>;
}) {
  const helpId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!file || disabled) return;
    if (await onUpload(file)) {
      form.reset();
      setFile(null);
    }
  }

  function selectFile(file: File | null) {
    const isPdf = file && (file.type === 'application/pdf' || (!file.type && /\.pdf$/i.test(file.name)));
    const message = !file ? '' : !isPdf ? 'Choose a PDF file.' : file.size === 0
      ? 'Choose a PDF file that is not empty.' : file.size >= maxPdfSize ? 'Choose a PDF smaller than 10 MB.' : '';
    setError(message);
    setFile(message ? null : file);
  }

  return (
    <form className="mt-4 space-y-3" onSubmit={submit} aria-busy={uploading}>
      <label className="label">
        {replacing ? 'Choose a replacement PDF' : 'Choose a PDF'}
        <input className="field file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1 file:text-teal-900"
          type="file" accept=".pdf,application/pdf" aria-describedby={helpId} aria-invalid={!!error}
          disabled={uploading} onChange={event => selectFile(event.target.files?.[0] ?? null)} />
      </label>
      <p id={helpId} className="text-sm text-slate-600">PDF must be smaller than 10 MB.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <button className="primary" disabled={disabled || !file}>{uploading ? 'Uploading…' : replacing ? 'Save replacement' : 'Upload PDF'}</button>
    </form>
  );
}
