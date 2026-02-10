import type { MenuIdType } from "./account.types";

export const ComparisonDate = {
  SECTION: "selection",
  SPECIFIED: "specified",
} as const;

export type ComparisonDateType = (typeof ComparisonDate)[keyof typeof ComparisonDate];

export type ComparisonDateItem = {
  id: string;
  dateSection?: string;
  dateSpecified?: Date;
  type: ComparisonDateType;
  enabled: boolean;
};

export type ComparisonDateState = {
  comparisonDates: ComparisonDateItem[];
  comparisonDatesByScreen: Record<MenuIdType, ComparisonDateItem[]>;
  currentScreenId: MenuIdType | null;
};

export type ComparisonDateActions = {
  initScreen: (menuId: MenuIdType) => void;
  confirmSelection: () => void;
  updateComparisonDates: (id: string, payload: Partial<ComparisonDateItem>) => void;
  getComparisonDates: (menuId: MenuIdType) => ComparisonDateItem[];
  clearComparisonDateStore: () => void;
};

export type ComparisonDateStore = ComparisonDateState & ComparisonDateActions;
