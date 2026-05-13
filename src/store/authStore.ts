import { create } from 'zustand';
import { UserProfile } from '../types';
import { saveAuthToken, clearAuthToken, saveUserProfile, getUserProfile, getAuthToken } from '../services/storage/asyncStorageHelpers';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: UserProfile, token: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: async (user, token) => {
    await saveAuthToken(token);
    await saveUserProfile(user);
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await clearAuthToken();
    set({ user: null, token: null, isAuthenticated: false });
  },

  restoreSession: async () => {
    try {
      const token = await getAuthToken();
      const user = await getUserProfile();
      if (token && user) {
        set({ user, token, isAuthenticated: true });
      }
    } finally {
      set({ isLoading: false });
    }
  },
}));
