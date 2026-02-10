import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { storeRegistry } from "./store-registry";

import { getDefaultComparisonDates } from "@/components/organisms/o-official-demand/o-official-demand-actual/actual-chart.helper";
import { STORAGE_KEYS } from "@/lib/configs";
import {
  ComparisonDate,
  type ComparisonDateItem,
  type ComparisonDateState,
  type ComparisonDateStore,
  type MenuIdType,
} from "@/types";

const initialState: ComparisonDateState = {
  comparisonDates: [],
  comparisonDatesByScreen: {} as Record<MenuIdType, ComparisonDateItem[]>,
  currentScreenId: null,
};
export const useComparisonDateStore = create<ComparisonDateStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initScreen: (menuId: MenuIdType) => {
        const { comparisonDatesByScreen } = get();
        const comparisonDates = comparisonDatesByScreen[menuId] || getDefaultComparisonDates();
        set({ currentScreenId: menuId, comparisonDates });
      },

      getComparisonDates: (menuId: MenuIdType) => {
        const { comparisonDatesByScreen } = get();
        const dates = comparisonDatesByScreen[menuId] ?? [];

        return dates.filter(
          (d) =>
            d.enabled &&
            ((d.type === ComparisonDate.SECTION && !!d.dateSection) ||
              (d.type === ComparisonDate.SPECIFIED && !!d.dateSpecified)),
        );
      },

      updateComparisonDates: (id: string, payload: Partial<ComparisonDateItem>) => {
        const { currentScreenId, comparisonDates } = get();
        if (!currentScreenId) return;
        const newComparisonDates = comparisonDates?.map((date) =>
          date?.id === id ? { ...date, ...payload } : date,
        );
        set({
          comparisonDates: newComparisonDates,
        });
      },

      confirmSelection: () => {
        const { currentScreenId, comparisonDates, comparisonDatesByScreen } = get();

        if (!currentScreenId) return;
        set({
          comparisonDatesByScreen: {
            ...comparisonDatesByScreen,
            [currentScreenId]: [...comparisonDates],
          },
        });
      },

      clearComparisonDateStore: () => {
        sessionStorage.removeItem(STORAGE_KEYS.COMPARISON_DATE_STORAGE);
        set(() => initialState);
      },
    })),
    {
      name: STORAGE_KEYS.COMPARISON_DATE_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        comparisonDatesByScreen: state.comparisonDatesByScreen,
      }),
    },
  ),
);

storeRegistry.register(() => {
  useComparisonDateStore.getState().clearComparisonDateStore();
});
