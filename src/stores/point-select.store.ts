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

      addPoint: (point: DemandPointSelect) => {
        const { currentScreenId, selectedPoints } = get();
        if (!currentScreenId) return false;

        // tạo list mới
        const nextPoints = [
          ...selectedPoints,
          {
            ...point,
            isFavorite: true,
          },
        ].sort((a, b) => {
          // 1️⃣ sort pointId dạng TEXT
          const pid = String(a.pointId).localeCompare(String(b.pointId));
          if (pid !== 0) return pid;

          // 2️⃣ cùng pointId → quá khứ đứng trước
          const aHas = a.date !== null && a.date !== "";
          const bHas = b.date !== null && b.date !== "";

          if (aHas !== bHas) return aHas ? -1 : 1;
          if (!aHas && !bHas) return 0;

          const at = new Date(a.date as any).getTime();
          const bt = new Date(b.date as any).getTime();

          const aValid = Number.isFinite(at);
          const bValid = Number.isFinite(bt);

          if (aValid !== bValid) return aValid ? -1 : 1;
          if (!aValid && !bValid) return 0;

          return at - bt; // quá khứ trước
        });

        // ✅ chỉ update sau khi đã sort
        set({
          selectedPoints: nextPoints,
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

      addPointsByScreen: (currentScreenId: MenuIdType, points: DemandPointSelect[]) => {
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

          if (hasInitialized && currentPoints.length > 0) return;

          currentPointsByScreen.selectedPoints = points;
          state.pointsByScreen[currentScreenId] = currentPointsByScreen;
          state.hasInitFavoriteByScreen[currentScreenId] = true;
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
