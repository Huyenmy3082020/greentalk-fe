import { useAuthStore } from "./auth.store";
import { useComparisonDateStore } from "./comparison-dates.store";
import { useMGHistoryStore } from "./management-graph-history.store";
import { useMGRealTimeStore } from "./management-graph-realtime.store";
import { usePointSelectStore } from "./point-select.store";
import { useRouteSearchStore } from "./route-search.store";
import { useTrendGraphStore } from "./trend-graph.store";

import { STORAGE_KEYS } from "@/lib/configs";

type ResetFunction = () => void;
class StoreRegistry {
  private resetFunctions = new Map<string, ResetFunction>();

  constructor() {
    this.registerCoreStores();
  }

  register(storeKey: string, resetFn: ResetFunction) {
    this.resetFunctions.set(storeKey, resetFn);
  }

  unregister(storeKey: string) {
    this.resetFunctions.delete(storeKey);
  }

  reset(storeKey: string) {
    const resetFn = this.resetFunctions.get(storeKey);

    if (!resetFn) return;

    try {
      resetFn();
    } catch (error) {
      console.error(`[store-registry] Failed to reset "${storeKey}"`, error);
    }
  }

  resetAll() {
    this.resetFunctions.forEach((_, storeKey) => {
      this.reset(storeKey);
    });
  }

  resetAllExcept(excludedStoreKeys: string[]) {
    const excludedSet = new Set(excludedStoreKeys);

    this.resetFunctions.forEach((_, storeKey) => {
      if (excludedSet.has(storeKey)) return;
      this.reset(storeKey);
    });
  }

  private registerCoreStores() {
    this.register(STORAGE_KEYS.AUTH_STORAGE, () => {
      useAuthStore.getState().clearAuthStorage();
      useAuthStore.persist.clearStorage();
    });

    this.register("point-select", () => {
      usePointSelectStore.getState().clearPointSelectStore();
      usePointSelectStore.persist.clearStorage();
    });

    this.register("comparison-dates", () => {
      useComparisonDateStore.getState().clearComparisonDateStore();
      useComparisonDateStore.persist.clearStorage();
    });

    this.register("management-graph-realtime", () => {
      useMGRealTimeStore.getState().clearMGRealTimeStorage();
      useMGRealTimeStore.persist.clearStorage();
    });

    this.register("management-graph-history", () => {
      useMGHistoryStore.getState().clearMGHistoryStorage();
      useMGHistoryStore.persist.clearStorage();
    });

    this.register("trend-graph", () => {
      useTrendGraphStore.getState().clearTrendGraphStorage();
      useTrendGraphStore.persist.clearStorage();
    });

    this.register("route-search", () => {
      useRouteSearchStore.getState().clearRouteSearchStore();
      useRouteSearchStore.persist.clearStorage();
    });
  }
}

export const storeRegistry = new StoreRegistry();
