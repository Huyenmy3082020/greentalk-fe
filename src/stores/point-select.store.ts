import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { getSelectedPointRowKey } from "@/components/molecules/m-popup/m-point-select-popup";
import { STORAGE_KEYS } from "@/lib/configs";
import {
  DayRadioValue,
  type DemandPointSelect,
  type MenuIdType,
  type PointsByScreenType,
  type PointSelectState,
  type PointSelectStore,
} from "@/types";

const initialState: PointSelectState = {
  selectedDate: new Date(),
  radioValue: DayRadioValue.TODAY,
  selectedPoints: [],
  pointsByScreen: {} as PointsByScreenType,
  hasInitFavoriteByScreen: {} as Record<MenuIdType, boolean>,
  currentScreenId: null,
  currentTime: new Date().getTime(),
};
export const usePointSelectStore = create<PointSelectStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initScreen: (menuId: MenuIdType) => {
        set((state) => {
          state.currentScreenId = menuId;
          state.selectedPoints = state.pointsByScreen[menuId]?.selectedPoints ?? [];
          state.selectedDate = state.pointsByScreen[menuId]?.selectedDate ?? new Date();
          state.groupId = state.pointsByScreen[menuId]?.groupId;
          state.radioValue = state.pointsByScreen[menuId]?.radioValue ?? DayRadioValue.TODAY;
        });
      },

      setCurrentTime: (currentTime: number) => {
        set((state) => {
          state.currentTime = currentTime;
        });
      },

      addPoint: (point: DemandPointSelect, sortType?: "string" | "number") => {
        const { currentScreenId } = get();
        if (!currentScreenId) return false;

        set((state) => {
          state.selectedPoints = [...state.selectedPoints, { ...point, isFavorite: true }].sort(
            (a, b) =>
              sortType === "number"
                ? Number(a.pointId) - Number(b.pointId)
                : String(a.pointId).localeCompare(String(b.pointId)),
          );
        });

        return true;
      },

      removePoint: (rowKey: string) => {
        const { currentScreenId } = get();
        if (!currentScreenId) return;

        set((state) => {
          const index = state.selectedPoints.findIndex((p, index) => {
            const currentRowKey = getSelectedPointRowKey(p, index);
            return currentRowKey === rowKey;
          });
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
        });
      },

      addPointsByScreen: (
        currentScreenId: MenuIdType,
        points: DemandPointSelect[],
        force?: boolean,
      ) => {
        set((state) => {
          const hasInitialized = state.hasInitFavoriteByScreen[currentScreenId];
          const currentPointsByScreen = state.pointsByScreen[currentScreenId] ?? {
            selectedDate: state.selectedDate,
            groupId: state.groupId,
            radioValue: state.radioValue,
            selectedPoints: [],
            currentScreenId: state.currentScreenId,
          };
          const currentPoints = currentPointsByScreen?.selectedPoints ?? [];

          if (!force && hasInitialized && currentPoints.length > 0) return;

          currentPointsByScreen.selectedPoints = points;
          state.pointsByScreen[currentScreenId] = currentPointsByScreen;
          state.hasInitFavoriteByScreen[currentScreenId] = true;
        });
      },

      removeDeletedPoints: (deletedPointIds: string[]) => {
        if (deletedPointIds.length === 0) return;

        const deletedSet = new Set(deletedPointIds);

        set((state) => {
          for (const screenId of Object.keys(state.pointsByScreen)) {
            const screen = state.pointsByScreen[screenId as unknown as MenuIdType];
            if (!screen?.selectedPoints) continue;

            screen.selectedPoints = screen.selectedPoints.filter(
              (p) => !deletedSet.has(String(p.pointId)),
            );
          }

          if (state.currentScreenId) {
            const currentScreen = state.pointsByScreen[state.currentScreenId];
            if (currentScreen) {
              state.selectedPoints = currentScreen.selectedPoints;
            }
          }
        });
      },

      setSelectedDate: (selectedDate) => {
        set((state) => {
          state.selectedDate = selectedDate;
        });
      },

      setRadioValue: (value) => {
        set((state) => {
          state.radioValue = value;
        });
      },

      setGroupId: (groupId?: number) => {
        set((state) => {
          state.groupId = groupId;
        });
      },

      confirmSelection: () => {
        const { currentScreenId } = get();
        if (!currentScreenId) return;

        set((state) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { pointsByScreen, hasInitFavoriteByScreen, ...currentState } = state;
          state.pointsByScreen[currentScreenId] = { ...currentState };
          state.hasInitFavoriteByScreen[currentScreenId] = true;
          state.currentTime = new Date().getTime();
        });
      },

      clearPointSelectStore: () => {
        sessionStorage.removeItem(STORAGE_KEYS.POINT_SELECT_STORAGE);
        set(() => initialState);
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
