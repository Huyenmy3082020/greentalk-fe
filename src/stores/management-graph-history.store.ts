import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { storeRegistry } from "./store-registry";

import { STORAGE_KEYS } from "@/lib/configs";
import {
  MGHistoryZoom,
  MGPeriod,
  MGSyncMode,
  type MGHistoryStore,
  type MGHistoryStoreState,
  type MGHistoryZoomType,
  type MGPeriodType,
  type MGSyncModeType,
} from "@/types";

const initialState: MGHistoryStoreState = {
  period: MGPeriod.TIME,
  zoomKey: MGHistoryZoom.ALL,
  syncMode: MGSyncMode.SYNC,
};

export const useMGHistoryStore = create<MGHistoryStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setPeriod: (period: MGPeriodType) => {
        set((state) => {
          state.period = period;
        });
      },

      setZoomKey: (zoomKey: MGHistoryZoomType) => {
        set((state) => {
          state.zoomKey = zoomKey;
        });
      },

      setSyncMode: (syncMode: MGSyncModeType) => {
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

storeRegistry.register(() => {
  useMGHistoryStore.getState().clearMGHistoryStorage();
});
