import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Submission } from '@/types';

interface AppState {
  // Auth
  isAdmin: boolean;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;

  // Local submission history (for contributors)
  localSubmissions: Submission[];
  addLocalSubmission: (submission: Submission) => void;
  clearLocalSubmissions: () => void;

  // UI State
  toast: {
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  };
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;

  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      isAdmin: false,
      adminLogin: (password: string) => {
        if (password === ADMIN_PASSWORD) {
          set({ isAdmin: true });
          return true;
        }
        return false;
      },
      adminLogout: () => set({ isAdmin: false }),

      // Local submissions
      localSubmissions: [],
      addLocalSubmission: (submission: Submission) => {
        set((state) => ({
          localSubmissions: [submission, ...state.localSubmissions]
        }));
      },
      clearLocalSubmissions: () => set({ localSubmissions: [] }),

      // Toast
      toast: {
        show: false,
        message: '',
        type: 'info'
      },
      showToast: (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        set({ toast: { show: true, message, type } });
        // Auto hide after 3 seconds
        setTimeout(() => {
          get().hideToast();
        }, 3000);
      },
      hideToast: () => {
        set((state) => ({
          toast: { ...state.toast, show: false }
        }));
      },

      // Loading
      isLoading: false,
      setLoading: (loading: boolean) => set({ isLoading: loading })
    }),
    {
      name: 'gaggoblin-storage',
      partialize: (state) => ({
        isAdmin: state.isAdmin,
        localSubmissions: state.localSubmissions
      })
    }
  )
);
