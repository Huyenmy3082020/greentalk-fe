import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { STORAGE_KEYS } from "@/lib/configs";
import {
  MGRealTimePeriod,
  MGRealTimeScaleMode,
  MGRealTimeSyncMode,
  MGRealTimeTickMode,
  MGRealTimeView,
  type MGRealTimePeriodType,
  type MGRealTimeScaleModeType,
  type MGRealTimeSyncModeType,
  type MGRealTimeTickModeType,
  type MGRealTimeViewType,
  type MGRealTimeStore,
  type MGRealTimeStoreState,
  type DemandPointSelect,
} from "@/types";

const initialState: MGRealTimeStoreState = {
  view: MGRealTimeView.POINT,
  period: MGRealTimePeriod.TIME,
  groupId: undefined,
  syncMode: MGRealTimeSyncMode.SYNC,
  scaleMode: MGRealTimeScaleMode.MANUAL,
  tickMode: MGRealTimeTickMode.POINT,
  zoomKey: "0",
  currentPoints: [],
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

      setPeriod: (period: MGRealTimePeriodType) => {
        set((state) => {
          state.period = period;
        });
      },

      setGroupId: (groupId?: string) => {
        set((state) => {
          state.groupId = groupId;
        });
      },

      setSyncMode: (syncMode: MGRealTimeSyncModeType) => {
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

      setCurrentPoints: (currentPoints: DemandPointSelect[]) => {
        set((state) => {
          state.currentPoints = currentPoints;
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
