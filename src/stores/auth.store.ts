import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { AuthActions, AuthState } from "@/types/auth.types";

import { STORAGE_KEYS } from "@/lib/configs";

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  rememberMe: false,
  path: "",
};

export const useAuthStore = create<AuthStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      login: ({ user, path, rememberMe }) =>
        set((state: AuthState) => {
          state.user = user;
          state.path = path;
          state.rememberMe = rememberMe;
          state.isAuthenticated = true;
        }),

      logout: () =>
        set((state) => ({
          ...initialState,
          user: state.rememberMe ? state.user : null,
          rememberMe: state.rememberMe,
        })),
    })),
    {
      name: STORAGE_KEYS.AUTH_STORAGE,
      partialize: (state) => {
        return {
          user: state.user,
          rememberMe: state.rememberMe,
          isAuthenticated: state.isAuthenticated,
        };
      },
    },
  ),
);
