import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { storeRegistry } from "./store-registry";

import { STORAGE_KEYS } from "@/lib/configs";
import {
  MGPeriod,
  MGRealTimeScaleMode,
  MGSyncMode,
  MGRealTimeTickMode,
  MGRealTimeView,
  type MGPeriodType,
  type MGRealTimeScaleModeType,
  type MGSyncModeType,
  type MGRealTimeTickModeType,
  type MGRealTimeViewType,
  type MGRealTimeStore,
  type MGRealTimeStoreState,
} from "@/types";

const initialState: MGRealTimeStoreState = {
  view: MGRealTimeView.POINT,
  period: MGPeriod.TIME,
  groupId: undefined,
  syncMode: MGSyncMode.SYNC,
  scaleMode: MGRealTimeScaleMode.MANUAL,
  tickMode: MGRealTimeTickMode.POINT,
  zoomKey: "0",
};

export const useMGRealTimeStore = create<MGRealTimeStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setView: (view: MGRealTimeViewType) => {
        set((state) => {
          state.view = view;
        });
      },

      setPeriod: (period: MGPeriodType) => {
        set((state) => {
          state.period = period;
        });
      },

      setGroupId: (groupId?: string) => {
        set((state) => {
          state.groupId = groupId;
        });
      },

      setSyncMode: (syncMode: MGSyncModeType) => {
        set((state) => {
          state.syncMode = syncMode;
        });
      },

      setScaleMode: (scaleMode: MGRealTimeScaleModeType) => {
        set((state) => {
          state.scaleMode = scaleMode;
        });
      },

      setTickMode: (tickMode: MGRealTimeTickModeType) => {
        set((state) => {
          state.tickMode = tickMode;
        });
      },

      setZoomKey: (zoomKey: string) => {
        set((state) => {
          state.zoomKey = zoomKey;
        });
      },

      clearMGRealTimeStorage: () => {
        set({ ...initialState });
      },
    })),
    {
      name: STORAGE_KEYS.MG_REAL_TIME_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => {
        return {
          view: state.view,
          period: state.period,
          groupId: state.groupId,
          syncMode: state.syncMode,
          scaleMode: state.scaleMode,
          tickMode: state.tickMode,
          zoomKey: state.zoomKey,
        };
      },
    },
  ),
);

storeRegistry.register(() => {
  useMGRealTimeStore.getState().clearMGRealTimeStorage();
});
