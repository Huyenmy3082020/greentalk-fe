import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { MenuList, Profile } from "@/types";
import type { AuthActions, AuthState } from "@/types/auth.types";

import { QUERY_KEYS, STORAGE_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";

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

      clearAuthStorage: () => {
        /** Save time call alarm search popup last */
        const lastFetchedAt = queryClient.getQueryState(
          QUERY_KEYS.ALARM.SEARCH_POPUP,
        )?.dataUpdatedAt;

        if (lastFetchedAt) {
          localStorage.setItem(STORAGE_KEYS.ALARM_LAST_FETCHED_AT, String(lastFetchedAt));
        }

        queryClient.cancelQueries();
        queryClient.clear();
        // Clear persist storage manually
        localStorage.removeItem(STORAGE_KEYS.AUTH_STORAGE);
        // Reset to initial state

        set((state) => ({
          ...initialState,
          user: state.rememberMe
            ? ({
                userId: state.user?.userId,
                username: state.user?.username,
              } as Profile)
            : null,
          rememberMe: state.rememberMe,
          isAuthenticated: false,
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
