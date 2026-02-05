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
  demandType: string;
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
  pointsByScreen: Record<string, DemandPointSelect[]>;
  currentScreenId: string | null;
};

export type PointSelectActions = {
  initScreen: (screenId: string) => void;
  addPoint: (point: DemandPointSelect) => boolean;
  removePoint: (pointId: number) => void;
  confirmSelection: () => void;
};

export type PointSelectStore = PointSelectState & PointSelectActions;

export const DayRadioValue = {
  TODAY: "today",
  SPECIFIED: "specified",
};

export type DayRadioValueType = (typeof DayRadioValue)[keyof typeof DayRadioValue];
