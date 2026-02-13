import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { storeRegistry } from "./store-registry";

import type { DemandPointSelect, MenuIdType, PointSelectState, PointSelectStore } from "@/types";

import { STORAGE_KEYS } from "@/lib/configs";

const initialState: PointSelectState = {
  selectedPoints: [],
  pointsByScreen: {} as Record<MenuIdType, DemandPointSelect[]>,
  hasInitFavoriteByScreen: {} as Record<MenuIdType, boolean>,
  currentScreenId: null,
};
export const usePointSelectStore = create<PointSelectStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initScreen: (menuId: MenuIdType) => {
        set((state) => {
          state.currentScreenId = menuId;
          state.selectedPoints = state.pointsByScreen[menuId] ?? [];
        });
      },

      addPoint: (point: DemandPointSelect) => {
        const { currentScreenId } = get();
        if (!currentScreenId) return false;

        set((state) => {
          state.selectedPoints.push({
            ...point,
            isFavorite: true,
          });
        });

        return true;
      },

      removePoint: (pointId: number) => {
        const { currentScreenId } = get();
        if (!currentScreenId) return;

        set((state) => {
          const index = state.selectedPoints.findIndex((p) => p.pointId === pointId);
          if (index !== -1) {
            state.selectedPoints.splice(index, 1);
          }
        });
      },

      addPointsFavorite: (favoritePoints: DemandPointSelect[]) => {
        const { currentScreenId } = get();
        if (!currentScreenId) return;

        set((state) => {
          const points = favoritePoints;

          state.selectedPoints = points;
          state.pointsByScreen[currentScreenId] = points;
        });
      },

      addPointsByScreen: (currentScreenId: MenuIdType, points: DemandPointSelect[]) => {
        set((state) => {
          const hasInitialized = state.hasInitFavoriteByScreen[currentScreenId];
          const currentPoints = state.pointsByScreen[currentScreenId] ?? [];

          if (hasInitialized && currentPoints.length > 0) return;

          state.pointsByScreen[currentScreenId] = points;
          state.hasInitFavoriteByScreen[currentScreenId] = true;
        });
      },

      confirmSelection: () => {
        const { currentScreenId } = get();
        if (!currentScreenId) return;

        set((state) => {
          state.pointsByScreen[currentScreenId] = [...state.selectedPoints];
          state.hasInitFavoriteByScreen[currentScreenId] = true;
        });
      },

      clearPointSelectStore: () => {
        sessionStorage.removeItem(STORAGE_KEYS.POINT_SELECT_STORAGE);
        set(() => initialState, true);
      },
    })),
    {
      name: STORAGE_KEYS.POINT_SELECT_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
      }),
    },
  ),
);

storeRegistry.register(() => {
  usePointSelectStore.getState().clearPointSelectStore();
  usePointSelectStore.persist.clearStorage();
});
