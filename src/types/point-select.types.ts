import type { MenuIdType } from "./account.types";

export type DemandPointSelect = {
  pointId: number;
  pointName: string;
  unitName: string;
  menuItemId: string;
  isFavorite: boolean;
  date?: string;
  pointTypeAi?: string;
  pointTypePi?: string;
};

export type DemandPointSelectQueryParams = {
  demandType: MenuIdType;
  groupId?: number;
  date?: Date;
};

export type PointFavoriteScreen = {
  demandType: string;
  name: string;
  points: DemandPointSelect[];
};

export interface SavedPointSelection {
  screenId: string;
  points: DemandPointSelect[];
  savedAt: string;
}

export type PointsByScreenType = Record<
  MenuIdType,
  Omit<PointSelectState, "pointsByScreen" | "hasInitFavoriteByScreen">
>;
export type SortPointType = "string" | "number";
export type PointSelectState = {
  selectedDate?: Date;
  groupId?: number;
  radioValue: DayRadioValueType;
  selectedPoints: DemandPointSelect[];
  pointsByScreen: PointsByScreenType;
  hasInitFavoriteByScreen: Record<MenuIdType, boolean>;
  currentScreenId: MenuIdType | null;
  currentTime: number;
};

export type PointSelectActions = {
  initScreen: (menuId: MenuIdType) => void;
  addPoint: (point: DemandPointSelect, sortType?: SortPointType) => boolean;
  addPointsFavorite: (point: DemandPointSelect[]) => void;
  addPointsByScreen: (
    currentScreenId: MenuIdType,
    point: DemandPointSelect[],
    force?: boolean,
  ) => void;
  removePoint: (rowKey: string) => void;
  confirmSelection: () => void;
  clearPointSelectStore: () => void;
  setSelectedDate: (selectedDate?: Date) => void;
  setRadioValue: (value: string) => void;
  setGroupId: (groupId?: number) => void;
  removeDeletedPoints: (deletedPointIds: string[]) => void;
  setCurrentTime: (currentTime: number) => void;
};

export type PointSelectStore = PointSelectState & PointSelectActions;

export const DayRadioValue = {
  TODAY: "today",
  SPECIFIED: "specified",
};

export type DayRadioValueType = (typeof DayRadioValue)[keyof typeof DayRadioValue];
