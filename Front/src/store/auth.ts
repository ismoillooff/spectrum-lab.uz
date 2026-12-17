import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AdminSession } from '../services/api';
import { persistStorage } from '../services/storage';

interface AuthState {
  session: AdminSession | null;
  setSession: (session: AdminSession) => void;
  logout: () => void;
}

/**
 * Admin session (demo): the signed token from POST /api/admin/login is kept in localStorage.
 * The token only unlocks the admin UI and /api/admin/* endpoints; it is verified server-side.
 */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      logout: () => set({ session: null }),
    }),
    { name: 'spectrum:admin-session', version: 1, storage: persistStorage<AuthState>() },
  ),
);

export const isSessionValid = (session: AdminSession | null): session is AdminSession => !!session && session.expiresAt * 1000 > Date.now();
