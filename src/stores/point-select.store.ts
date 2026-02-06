import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { DemandPointSelect, MenuIdType, PointSelectState, PointSelectStore } from "@/types";

import { STORAGE_KEYS } from "@/lib/configs";

const initialState: PointSelectState = {
  selectedPoints: [],
  pointsByScreen: {} as Record<MenuIdType, DemandPointSelect[]>,
  currentScreenId: null,
};
export const usePointSelectStore = create<PointSelectStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initScreen: (menuId: MenuIdType) => {
        const { pointsByScreen } = get();
        const selectedPoints = pointsByScreen[menuId] || [];
        set({ currentScreenId: menuId, selectedPoints });
      },

      addPoint: (point: DemandPointSelect) => {
        const { currentScreenId, selectedPoints } = get();
        if (!currentScreenId) {
          // set({ error: "画面IDが設定されていません。" });
          return false;
        }

        // Validation 1: Max 5 points
        if (selectedPoints.length >= 5) {
          // set({ error: "選択済ポイントは5つまでしか設定できません。" });
          return false;
        }

        // Validation 2: Same unit
        if (selectedPoints.length > 0) {
          const firstUnit = selectedPoints[0].unitName;
          if (point.unitName !== firstUnit) {
            // set({ error: "同じ単位を選択してください。" });
            return false;
          }
        }

        // Add point with isFavorite = true
        const updatedPoint: DemandPointSelect = { ...point, isFavorite: true };

        set({
          selectedPoints: [...selectedPoints, updatedPoint],
        });
        return true;
      },

      removePoint: (pointId: number) => {
        const { currentScreenId, selectedPoints } = get();
        if (!currentScreenId) return;
        set({
          selectedPoints: selectedPoints.filter((p) => p.pointId !== pointId),
        });
      },

      addPointsFavorite: (favoritePoints: DemandPointSelect[]) => {
        const { currentScreenId } = get();

        if (!currentScreenId) {
          // set({ error: "画面IDが設定されていません。" });
          return;
        }

        // Validate max 5 points
        if (favoritePoints.length > 5) {
          set({
            // error: `お気に入りが${MAX_SELECTED_POINTS}件を超えています。最初の${MAX_SELECTED_POINTS}件のみ読み込みます。`,
            selectedPoints: favoritePoints.slice(0, 5),
          });
          return;
        }

        // Validate same unit
        if (favoritePoints.length > 1) {
          const firstUnit = favoritePoints[0].unitName;
          const allSameUnit = favoritePoints.every((p) => p.unitName === firstUnit);
          if (!allSameUnit) {
            // set({ error: "お気に入りに異なる単位のポイントが含まれています。" });
            return;
          }
        }

        // Replace draft with favorites
        set({
          selectedPoints: favoritePoints,
        });
      },

      confirmSelection: () => {
        const { currentScreenId, selectedPoints, pointsByScreen } = get();

        if (!currentScreenId) return;

        set({
          pointsByScreen: {
            ...pointsByScreen,
            [currentScreenId]: [...selectedPoints],
          },
        });
      },
    })),
    {
      name: STORAGE_KEYS.POINT_SELECT_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        pointsByScreen: state.pointsByScreen,
      }),
    },
  ),
);
