import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { STORAGE_KEYS } from "@/lib/configs";

type RouteSearchState = {
  searchesByPath: Record<string, string>;
};

type RouteSearchActions = {
  rememberSearch: (pathname: string, search: string) => void;
  getRememberedSearch: (pathname: string) => string;
  clearRememberedSearch: (pathname: string) => void;
  clearRouteSearchStore: () => void;
};

type RouteSearchStore = RouteSearchState & RouteSearchActions;

const initialState: RouteSearchState = {
  searchesByPath: {},
};

export const useRouteSearchStore = create<RouteSearchStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      rememberSearch: (pathname, search) => {
        if (!pathname || !search) return;

        set((state) => {
          state.searchesByPath[pathname] = search;
        });
      },

      getRememberedSearch: (pathname) => get().searchesByPath[pathname] ?? "",

      clearRememberedSearch: (pathname) => {
        if (!pathname) return;

        set((state) => {
          delete state.searchesByPath[pathname];
        });
      },

      clearRouteSearchStore: () => {
        sessionStorage.removeItem(STORAGE_KEYS.ROUTE_SEARCH_STORAGE);
        set(() => initialState);
      },
    })),
    {
      name: STORAGE_KEYS.ROUTE_SEARCH_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        searchesByPath: state.searchesByPath,
      }),
    },
  ),
);
