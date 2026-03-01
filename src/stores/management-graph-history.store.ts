import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { STORAGE_KEYS } from "@/lib/configs";
import {
  MGHistoryZoom,
  MGHistoryPeriod,
  MGHistorySyncMode,
  type MGHistoryStore,
  type MGHistoryStoreState,
  type MGHistoryZoomType,
  type MGHistoryPeriodType,
  type MGHistorySyncModeType,
} from "@/types";

const initialState: MGHistoryStoreState = {
  period: MGHistoryPeriod.TIME,
  zoomKey: MGHistoryZoom.ALL,
  syncMode: MGHistorySyncMode.SYNC,
};

export const useMGHistoryStore = create<MGHistoryStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setPeriod: (period: MGHistoryPeriodType) => {
        set((state) => {
          state.period = period;
        });
      },

      setZoomKey: (zoomKey: MGHistoryZoomType) => {
        set((state) => {
          state.zoomKey = zoomKey;
        });
      },

      setSyncMode: (syncMode: MGHistorySyncModeType) => {
        set((state) => {
          state.syncMode = syncMode;
        });
      },

      clearMGHistoryStorage: () => {
        set({ ...initialState });
      },
    })),
    {
      name: STORAGE_KEYS.MG_HISTORY_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        period: state.period,
        zoomKey: state.zoomKey,
        syncMode: state.syncMode,
      }),
    },
  ),
);
