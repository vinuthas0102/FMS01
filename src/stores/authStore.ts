import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  devRole: UserRole | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  setDevRole: (role: UserRole | null) => void;
  getEffectiveRole: () => UserRole;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      devRole: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setToken: (token) => set({ token }),

      setDevRole: (role) => set({ devRole: role }),

      getEffectiveRole: () => {
        const { user, devRole } = get();
        return devRole || user?.role || UserRole.PUBLIC;
      },

      login: async (email, password) => {
        try {
          const { user, session } = await authService.login({ email, password });
          set({
            user,
            token: session?.access_token || null,
            isAuthenticated: true,
          });
        } catch (error) {
          console.error('Login error:', error);
          throw error;
        }
      },

      register: async (userData) => {
        try {
          const { user, session } = await authService.register(userData);
          set({
            user,
            token: session?.access_token || null,
            isAuthenticated: true,
          });
        } catch (error) {
          console.error('Registration error:', error);
          throw error;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            devRole: null,
          });
        } catch (error) {
          console.error('Logout error:', error);
          throw error;
        }
      },

      initialize: async () => {
        try {
          set({ isLoading: true });
          const user = await authService.getCurrentUser();
          set({
            user,
            isAuthenticated: !!user,
            isLoading: false,
          });
        } catch (error) {
          console.error('Initialize error:', error);
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'fams-auth',
      partialize: (state) => ({
        token: state.token,
        devRole: state.devRole,
      }),
    }
  )
);
