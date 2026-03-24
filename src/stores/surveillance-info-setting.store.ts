import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

import type {
  AnalogRow,
  CycleRow,
  DemandRow,
  ScheduleRow,
  SurveillanceRow,
  WorkType,
} from "@/types";

// ─── Constants ─────────────────────────────────────────────────

/** All 7 day indices: 0=Sun, 1=Mon ... 6=Sat */
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6] as const;

/** Default work days: Mon-Fri */
const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5];

// ─── State ─────────────────────────────────────────────────────

interface SurveillanceInfoSettingState {
  /** Currently active tab: "work" or "unwork" */
  activeTab: WorkType;

  /** Day indices considered as work days (0=Sun..6=Sat) */
  workDays: number[];

  /** Rows for work-day table */
  workRows: SurveillanceRow[];

  /** Rows for unwork-day table */
  unworkRows: SurveillanceRow[];

  /** Selected row IDs in the ACTIVE table */
  selectedRowIds: string[];

  /** Global demand messages (shared across all rows) */
  demandMessageNoteLevelLight: string;
  demandMessageNoteLevelHeavy: string;
  demandMessageAlertLevelLight: string;
  demandMessageAlertLevelHeavy: string;

  /** Global analog messages (shared across all rows) */
  analogMessageAlertUpper: string;
  analogMessageAlertLower: string;
}

// ─── Actions ───────────────────────────────────────────────────

interface SurveillanceInfoSettingActions {
  // ── Tab / Day management ──

  /** Switch between work and unwork tab */
  setActiveTab: (tab: WorkType) => void;

  /** Set work days array (unwork days auto-computed) */
  setWorkDays: (days: number[]) => void;

  /** Toggle a single day between work <-> unwork */
  toggleDay: (dayIndex: number) => void;

  // ── Row management (operates on active table) ──

  /** Backward-compat getter: returns active table rows */
  readonly rows: SurveillanceRow[];

  /** Add a new row to the active table */
  addRow: (row: SurveillanceRow) => void;

  /** Remove rows by their IDs from the active table */
  removeRows: (ids: string[]) => void;

  /** Update an existing row by ID in the active table */
  updateRow: (id: string, data: Partial<SurveillanceRow>) => void;

  /** Toggle selection of a single row */
  toggleRowSelection: (id: string) => void;

  /** Select or deselect all rows in the active table */
  toggleSelectAll: () => void;

  /** Clear all selected rows */
  clearSelection: () => void;

  /** Replace all rows in the active table */
  setRows: (rows: SurveillanceRow[]) => void;

  /** Replace work rows specifically */
  setWorkRows: (rows: SurveillanceRow[]) => void;

  /** Replace unwork rows specifically */
  setUnworkRows: (rows: SurveillanceRow[]) => void;

  // ── Global messages ──

  /** Set global demand messages */
  setDemandMessages: (messages: {
    noteLevelLight: string;
    noteLevelHeavy: string;
    alertLevelLight: string;
    alertLevelHeavy: string;
  }) => void;

  /** Set global analog messages */
  setAnalogMessages: (messages: { alertUpper: string; alertLower: string }) => void;

  /** Reset the entire store to initial state */
  resetStore: () => void;
}

type SurveillanceInfoSettingStore = SurveillanceInfoSettingState & SurveillanceInfoSettingActions;

const initialState: SurveillanceInfoSettingState = {
  activeTab: "work",
  workDays: DEFAULT_WORK_DAYS,
  workRows: [],
  unworkRows: [],
  selectedRowIds: [],
  demandMessageNoteLevelLight: "",
  demandMessageNoteLevelHeavy: "",
  demandMessageAlertLevelLight: "",
  demandMessageAlertLevelHeavy: "",
  analogMessageAlertUpper: "",
  analogMessageAlertLower: "",
};

/**
 * Compute unwork days by subtracting work days from all 7 days.
 */
export const getUnworkDays = (workDays: number[]): number[] =>
  ALL_DAYS.filter((d) => !workDays.includes(d));

export const useSurveillanceInfoSettingStore = create<SurveillanceInfoSettingStore>()(
  immer((set, get) => ({
    ...initialState,

    /** Computed getter: returns rows of the active table */
    get rows() {
      const state = get();
      return state.activeTab === "work" ? state.workRows : state.unworkRows;
    },

    // ── Tab / Day management ──────────────────────────────────

    setActiveTab: (tab) => {
      set((state) => {
        state.activeTab = tab;
        state.selectedRowIds = [];
      });
    },

    setWorkDays: (days) => {
      set((state) => {
        state.workDays = days;
      });
    },

    toggleDay: (dayIndex) => {
      set((state) => {
        const idx = state.workDays.indexOf(dayIndex);
        if (idx !== -1) {
          state.workDays.splice(idx, 1);
        } else {
          state.workDays.push(dayIndex);
          state.workDays.sort((a, b) => a - b);
        }
      });
    },

    // ── Row management ────────────────────────────────────────

    addRow: (row) => {
      set((state) => {
        const target = state.activeTab === "work" ? state.workRows : state.unworkRows;
        target.push(row);
      });
    },

    removeRows: (ids) => {
      set((state) => {
        if (state.activeTab === "work") {
          state.workRows = state.workRows.filter((r) => !ids.includes(r.id));
        } else {
          state.unworkRows = state.unworkRows.filter((r) => !ids.includes(r.id));
        }
        state.selectedRowIds = state.selectedRowIds.filter((id) => !ids.includes(id));
      });
    },

    updateRow: (id, data) => {
      set((state) => {
        const target = state.activeTab === "work" ? state.workRows : state.unworkRows;
        const index = target.findIndex((r) => r.id === id);
        if (index !== -1) {
          Object.assign(target[index], data);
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
        const activeRows = state.activeTab === "work" ? state.workRows : state.unworkRows;
        if (state.selectedRowIds.length === activeRows.length) {
          state.selectedRowIds = [];
        } else {
          state.selectedRowIds = activeRows.map((r) => r.id);
        }
      });
    },

    clearSelection: () => {
      set((state) => {
        state.selectedRowIds = [];
      });
    },

    setRows: (rows) => {
      set((state) => {
        if (state.activeTab === "work") {
          state.workRows = rows;
        } else {
          state.unworkRows = rows;
        }
        state.selectedRowIds = [];
      });
    },

    setWorkRows: (rows) => {
      set((state) => {
        state.workRows = rows;
      });
    },

    setUnworkRows: (rows) => {
      set((state) => {
        state.unworkRows = rows;
      });
    },

    // ── Global messages ───────────────────────────────────────

    setDemandMessages: (messages) => {
      set((state) => {
        state.demandMessageNoteLevelLight = messages.noteLevelLight;
        state.demandMessageNoteLevelHeavy = messages.noteLevelHeavy;
        state.demandMessageAlertLevelLight = messages.alertLevelLight;
        state.demandMessageAlertLevelHeavy = messages.alertLevelHeavy;
      });
    },

    setAnalogMessages: (messages) => {
      set((state) => {
        state.analogMessageAlertUpper = messages.alertUpper;
        state.analogMessageAlertLower = messages.alertLower;
      });
    },

    resetStore: () => {
      set({ ...initialState });
    },
  })),
);

// ─── Helper Type Guards ────────────────────────────────────────

export const isDemandRow = (row: SurveillanceRow): row is DemandRow => "targetValue" in row;

export const isAnalogRow = (row: SurveillanceRow): row is AnalogRow => "upperLimitTrigger" in row;

export const isScheduleRow = (row: SurveillanceRow): row is ScheduleRow =>
  "inTimeAction" in row && !("cyclePatternId" in row);

export const isCycleRow = (row: SurveillanceRow): row is CycleRow => "cyclePatternId" in row;
