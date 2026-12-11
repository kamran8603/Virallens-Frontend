import { request } from '../../lib/api';

export type ChatSource = {
  sourceId: number;
  documentId: string;
  fileName: string;
  pageNumber: number;
};

export type ChatReply = {
  answer: string;
  sources: ChatSource[];
};

export async function askQuestion(question: string) {
  const reply = await request<ChatReply>('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (typeof reply.answer !== 'string' || !Array.isArray(reply.sources)) {
    throw new Error('The server did not return a chat answer.');
  }
  return reply;
}
