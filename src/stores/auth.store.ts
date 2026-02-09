import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { MenuList } from "@/types";
import type { AuthActions, AuthState } from "@/types/auth.types";

import { STORAGE_KEYS } from "@/lib/configs";

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  rememberMe: false,
  path: "",
  routes: [],
};

export const useAuthStore = create<AuthStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      hydrate: (payload) =>
        set((state) => ({
          ...state,
          ...payload,
        })),

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setRoutes: (menu: MenuList[]) =>
        set((state: AuthState) => {
          state.routes = menu;
        }),

      loginStore: ({ user, path, rememberMe }) =>
        set((state: AuthState) => {
          state.user = user;
          state.path = path;
          state.rememberMe = rememberMe;
          state.isAuthenticated = true;
        }),

      logoutStore: () =>
        set((state) => ({
          ...initialState,
          user: state.rememberMe ? state.user : null,
          rememberMe: state.rememberMe,
        })),

      clearAuthStorage: () => {
        // Clear persist storage manually
        localStorage.removeItem(STORAGE_KEYS.AUTH_STORAGE);
        // Reset to initial state
        set((state) => ({
          ...initialState,
          user: state.rememberMe ? state.user : null,
          rememberMe: state.rememberMe,
        }));
      },
    })),
    {
      name: STORAGE_KEYS.AUTH_STORAGE,
      partialize: (state) => {
        return {
          user: state.user,
          rememberMe: state.rememberMe,
          isAuthenticated: state.isAuthenticated,
          routes: state.routes,
        };
      },
    },
  ),
);
