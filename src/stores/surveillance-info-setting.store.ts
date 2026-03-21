import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

import type {
  AnalogRow,
  CycleRow,
  DemandRow,
  ScheduleRow,
  // SurveillancePointTypeType,
  SurveillanceRow,
} from "@/types";

// ─── State ─────────────────────────────────────────────────────

interface SurveillanceInfoSettingState {
  rows: SurveillanceRow[];
  selectedRowIds: string[];
}

// ─── Actions ───────────────────────────────────────────────────

interface SurveillanceInfoSettingActions {
  /** Add a new row to the table */
  addRow: (row: SurveillanceRow) => void;

  /** Remove rows by their IDs */
  removeRows: (ids: string[]) => void;

  /** Update an existing row by ID — replaces entire row */
  updateRow: (id: string, row: SurveillanceRow) => void;

  /** Toggle selection of a single row */
  toggleRowSelection: (id: string) => void;

  /** Select or deselect all rows */
  toggleSelectAll: () => void;

  /** Clear all selected rows */
  clearSelection: () => void;

  /** Reset the entire store to initial state */
  resetStore: () => void;

  /** Replace all rows (used when loading from API / mock) */
  setRows: (rows: SurveillanceRow[]) => void;
}

type SurveillanceInfoSettingStore = SurveillanceInfoSettingState & SurveillanceInfoSettingActions;

const initialState: SurveillanceInfoSettingState = {
  rows: [],
  selectedRowIds: [],
};

export const useSurveillanceInfoSettingStore = create<SurveillanceInfoSettingStore>()(
  immer((set) => ({
    ...initialState,

    addRow: (row) => {
      set((state) => {
        state.rows.push(row);
      });
    },

    removeRows: (ids) => {
      set((state) => {
        state.rows = state.rows.filter((r) => !ids.includes(r.id));
        state.selectedRowIds = state.selectedRowIds.filter((id) => !ids.includes(id));
      });
    },

    updateRow: (id, row) => {
      set((state) => {
        const index = state.rows.findIndex((r) => r.id === id);
        if (index !== -1) {
          state.rows[index] = row;
        }
      });
    },

    toggleRowSelection: (id) => {
      set((state) => {
        const idx = state.selectedRowIds.indexOf(id);
        if (idx === -1) {
          state.selectedRowIds.push(id);
        } else {
          state.selectedRowIds.splice(idx, 1);
        }
      });
    },

    toggleSelectAll: () => {
      set((state) => {
        if (state.selectedRowIds.length === state.rows.length) {
          state.selectedRowIds = [];
        } else {
          state.selectedRowIds = state.rows.map((r) => r.id);
        }
      });
    },

    clearSelection: () => {
      set((state) => {
        state.selectedRowIds = [];
      });
    },

    resetStore: () => {
      set({ ...initialState });
    },

    setRows: (rows) => {
      set((state) => {
        state.rows = rows;
        state.selectedRowIds = [];
      });
    },
  })),
);

// ─── Helper Type Guards ────────────────────────────────────────

export const isDemandRow = (row: SurveillanceRow): row is DemandRow => "targetValue" in row;

export const isAnalogRow = (row: SurveillanceRow): row is AnalogRow => "upperLimitTrigger" in row;

export const isScheduleRow = (row: SurveillanceRow): row is ScheduleRow => "inTimeAction" in row;

export const isCycleRow = (row: SurveillanceRow): row is CycleRow => "cyclePatternId" in row;
