import { request } from '../../lib/api';

export const maxPdfSize = 10 * 1024 * 1024;

export type DocumentRecord = {
  _id: string;
  fileName: string;
  fileSize: number;
  status?: string;
};

async function sendPdf(path: string, method: 'POST' | 'PUT', file: File) {
  const body = new FormData();
  body.append('file', file.type ? file : new Blob([file], { type: 'application/pdf' }), file.name);
  const { document } = await request<{ document: DocumentRecord }>(path, { method, body });
  if (!document?._id) throw new Error('The server did not return the saved document.');
  return document;
}

const documentPath = (id: string) => '/api/documents/' + encodeURIComponent(id);

export const documentsApi = {
  async list() {
    const { documents } = await request<{ documents: DocumentRecord[] }>('/api/documents');
    if (!Array.isArray(documents)) throw new Error('The server did not return a document list.');
    return documents;
  },
  upload: (file: File) => sendPdf('/api/documents/upload', 'POST', file),
  replace: (id: string, file: File) => sendPdf(documentPath(id), 'PUT', file),
  remove: (id: string) => request<{ message: string }>(documentPath(id), { method: 'DELETE' }),
};
