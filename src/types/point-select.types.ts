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
  date?: string;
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

export type PointSelectState = {
  selectedPoints: DemandPointSelect[];
  pointsByScreen: Record<MenuIdType, DemandPointSelect[]>;
  hasInitFavoriteByScreen: Record<MenuIdType, boolean>;
  currentScreenId: MenuIdType | null;
};

export type PointSelectActions = {
  initScreen: (menuId: MenuIdType) => void;
  addPoint: (point: DemandPointSelect) => boolean;
  addPointsFavorite: (point: DemandPointSelect[]) => void;
  addPointsByScreen: (currentScreenId: MenuIdType, point: DemandPointSelect[]) => void;
  removePoint: (pointId: number) => void;
  confirmSelection: () => void;
  clearPointSelectStore: () => void;
};

export type PointSelectStore = PointSelectState & PointSelectActions;

export const DayRadioValue = {
  TODAY: "today",
  SPECIFIED: "specified",
};

export type DayRadioValueType = (typeof DayRadioValue)[keyof typeof DayRadioValue];
