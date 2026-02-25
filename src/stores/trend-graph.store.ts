import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { STORAGE_KEYS } from "@/lib/configs";

interface TrendGraphStoreState {
  scaleMode: "auto" | "manual";
  maxValue: string;
  minValue: string;
  yGroupMode: "point" | "unit";
  zoomKey: number;
}

interface TrendGraphStoreActions {
  setScaleMode: (mode: "auto" | "manual") => void;
  setMaxValue: (value: string) => void;
  setMinValue: (value: string) => void;
  setYGroupMode: (mode: "point" | "unit") => void;
  setZoomKey: (key: number) => void;
  clearTrendGraphStorage: () => void;
}

type TrendGraphStore = TrendGraphStoreState & TrendGraphStoreActions;

const initialState: TrendGraphStoreState = {
  scaleMode: "auto",
  maxValue: "",
  minValue: "",
  yGroupMode: "point",
  zoomKey: 10,
};

export const useTrendGraphStore = create<TrendGraphStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setScaleMode: (mode: "auto" | "manual") => {
        set((state) => {
          state.scaleMode = mode;
          if (mode === "auto") {
            state.maxValue = "";
            state.minValue = "";
          }
        });
      },

      setMaxValue: (value: string) => {
        set((state) => {
          state.maxValue = value;
        });
      },

      setMinValue: (value: string) => {
        set((state) => {
          state.minValue = value;
        });
      },

      setYGroupMode: (mode: "point" | "unit") => {
        set((state) => {
          state.yGroupMode = mode;
        });
      },

      setZoomKey: (key: number) => {
        set((state) => {
          state.zoomKey = key;
        });
      },

      clearTrendGraphStorage: () => {
        set({ ...initialState });
      },
    })),
    {
      name: STORAGE_KEYS.TREND_GRAPH_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        scaleMode: state.scaleMode,
        maxValue: state.maxValue,
        minValue: state.minValue,
        yGroupMode: state.yGroupMode,
        zoomKey: state.zoomKey,
      }),
    },
  ),
);
