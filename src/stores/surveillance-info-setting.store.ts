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

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6] as const;

const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5];

interface SurveillanceInfoSettingState {
  activeTab: WorkType;

  workDays: number[];

  workRows: SurveillanceRow[];

  unworkRows: SurveillanceRow[];

  selectedRowIds: string[];

  demandMessageNoteLevelLight: string;
  demandMessageNoteLevelHeavy: string;
  demandMessageAlertLevelLight: string;
  demandMessageAlertLevelHeavy: string;

  analogMessageAlertUpper: string;
  analogMessageAlertLower: string;
}

interface SurveillanceInfoSettingActions {
  setActiveTab: (tab: WorkType) => void;

  setWorkDays: (days: number[]) => void;

  toggleDay: (dayIndex: number) => void;

  addRow: (row: SurveillanceRow) => void;

  removeRows: (ids: string[]) => void;

  updateRow: (id: string, data: Partial<SurveillanceRow>) => void;
  toggleRowSelection: (id: string) => void;
  toggleSelectAll: () => void;

  clearSelection: () => void;
  setRows: (rows: SurveillanceRow[]) => void;

  setWorkRows: (rows: SurveillanceRow[]) => void;

  setUnworkRows: (rows: SurveillanceRow[]) => void;

  setDemandMessages: (messages: {
    noteLevelLight: string;
    noteLevelHeavy: string;
    alertLevelLight: string;
    alertLevelHeavy: string;
  }) => void;

  setAnalogMessages: (messages: { alertUpper: string; alertLower: string }) => void;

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

export const getUnworkDays = (workDays: number[]): number[] =>
  ALL_DAYS.filter((d) => !workDays.includes(d));

export const useSurveillanceInfoSettingStore = create<SurveillanceInfoSettingStore>()(
  immer((set) => ({
    ...initialState,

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

export const isDemandRow = (row: SurveillanceRow): row is DemandRow => "targetValue" in row;

export const isAnalogRow = (row: SurveillanceRow): row is AnalogRow => "upperLimitTrigger" in row;

export const isScheduleRow = (row: SurveillanceRow): row is ScheduleRow =>
  "inTimeAction" in row && !("cyclePatternId" in row);

export const isCycleRow = (row: SurveillanceRow): row is CycleRow => "cyclePatternId" in row;
