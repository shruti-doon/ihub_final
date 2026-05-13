import { create } from 'zustand';
import { ChatMessage, ChatSession } from '../types';
import { saveChatSession, getChatSessions } from '../services/storage/asyncStorageHelpers';
import { sendChatMessage } from '../services/api/chatAPI';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

interface ChatState {
  sessions: ChatSession[];
  activeSession: ChatSession | null;
  isTyping: boolean;
  error: string | null;

  startSession: () => void;
  sendMessage: (content: string) => Promise<void>;
  loadSessions: () => Promise<void>;
  clearError: () => void;
}

function createSession(): ChatSession {
  return {
    id: uuidv4(),
    startedAt: new Date().toISOString(),
    messages: [],
  };
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  activeSession: null,
  isTyping: false,
  error: null,

  startSession: () => {
    set({ activeSession: createSession(), error: null });
  },

  sendMessage: async (content) => {
    const { activeSession } = get();
    if (!activeSession) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const updatedSession: ChatSession = {
      ...activeSession,
      messages: [...activeSession.messages, userMsg],
    };
    set({ activeSession: updatedSession, isTyping: true, error: null });

    try {
      const history = updatedSession.messages
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));

      const response = await sendChatMessage(content, history);

      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
        sources: response.sources,
      };

      const finalSession: ChatSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, assistantMsg],
      };

      await saveChatSession(finalSession);
      set({ activeSession: finalSession, isTyping: false });
    } catch (error: any) {
      set({ isTyping: false, error: error.message || 'Failed to get response.' });
    }
  },

  loadSessions: async () => {
    const sessions = await getChatSessions();
    set({ sessions });
  },

  clearError: () => set({ error: null }),
}));
