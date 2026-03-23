import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

import type { SurveillanceTermState, SurveillanceTermStore } from "@/types";

const initialState: SurveillanceTermState = {
  basicInfo: undefined,
};
export const useSurveillanceTermStore = create<SurveillanceTermStore>()(
  immer((set) => ({
    ...initialState,
    setBasicInfo: (info) => set({ basicInfo: info }),
    clearBasicInfo: () => set({ basicInfo: undefined }),
  })),
);
