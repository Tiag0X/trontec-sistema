import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  role: string;
  name: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  permissions: string[];
  login: (token: string, user: User, permissions: string[]) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      permissions: [],
      login: (token, user, permissions) =>
        set({ token, user, isAuthenticated: true, permissions }),
      logout: () =>
        set({ token: null, user: null, isAuthenticated: false, permissions: [] }),
    }),
    {
      name: 'trontec-auth-storage',
    }
  )
);
