import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { DemandPointSelect, PointSelectState, PointSelectStore } from "@/types";

import { STORAGE_KEYS } from "@/lib/configs";

const initialState: PointSelectState = {
  selectedPoints: [],
  pointsByScreen: {},
  currentScreenId: null,
};
export const usePointSelectStore = create<PointSelectStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initScreen: (screenId: string) => {
        const { pointsByScreen } = get();
        const selectedPoints = pointsByScreen[screenId] || [];
        set({ currentScreenId: screenId, selectedPoints });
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
