import apiClient from './apiClient';
import { ChatMessage, ChatSource } from '../../types';

export interface ChatQueryResponse {
  answer: string;
  sources: ChatSource[];
  chunks_used?: string[];
}

export async function sendChatMessage(
  question: string,
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<ChatQueryResponse> {
  const res = await apiClient.post<ChatQueryResponse>('/chat/query', {
    question,
    history,
  });
  return res.data;
}

export async function submitFeedback(
  messageId: string,
  feedback: 'thumbs_up' | 'thumbs_down'
): Promise<void> {
  await apiClient.post('/chat/feedback', { messageId, feedback });
}
