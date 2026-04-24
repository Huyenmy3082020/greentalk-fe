import type { MenuList } from "./common.types";
import type { Role } from "@/lib/constants";

export type Profile = {
  userId: string;
  userType: Role;
  userTypeName: string;
  username: string;
  userPopupEffective: boolean;
  menuItemId: number;
  menuItemUrl: string;
  menuItemName: string;
  menuList: MenuList[];
};

export interface ChangePasswordRequest {
  currentPassword?: string;
  newPassword?: string;
}

export interface EmailAlarmConfig {
  email: string;
  startTime: number; // Hour (0-23)
  endTime: number; // Hour (0-23)
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface EmailPointConfig {
  emailAlertConfigList: {
    emailAddress: string;
    fromSendTime: number;
    toSendTime: number;
    useDay: {
      MONDAY: boolean;
      TUESDAY: boolean;
      WEDNESDAY: boolean;
      THURSDAY: boolean;
      FRIDAY: boolean;
      SATURDAY: boolean;
      SUNDAY: boolean;
    };
    // useHoliday: string;
    // useHolidayFlg: string;
    // holidayGroupId: string;
  }[];
  userPopupEffective: boolean;
}

export interface FavoritePointConfig {
  pointId: number;
  pointName: string;
  unitName: string;
  menuItemId: string;
  isFavorite: boolean;
}
export type SimpleGraphPointConfig = FavoritePointConfig;

export type PointConfig = FavoritePointConfig;

export const MenuId = {
  DEMAND_30: 2010,
  DEMAND_60: 2020,
  TREND: 3010,
  MANAGEMENT_REALTIME: 4010,
  MANAGEMENT_HISTORY: 4020,
  OFFICIAL_DEMAND: 1010,
  OFFICIAL_DEMAND_ANY: 1050,
  SIMPLE_GRAPH: 1050,
} as const;

export type MenuIdType = (typeof MenuId)[keyof typeof MenuId];
export interface SimpleGraphPointConfigRequest {
  pointId: number;
  menuItemId: MenuIdType;
}

// Mapping from UI section ID to MenuId for FavoritePointConfig API
export const SectionToMenuId: Record<string, MenuIdType> = {
  demandGraph30min: MenuId.DEMAND_30,
  demandGraph60min: MenuId.DEMAND_60,
  trendGraph: MenuId.TREND,
  managementGraph: MenuId.MANAGEMENT_REALTIME,
  officialDemand: MenuId.OFFICIAL_DEMAND,
  simpleGraph: MenuId.SIMPLE_GRAPH,
};

export type FavoritePointConfigRequest = SimpleGraphPointConfigRequest;

export type PointConfigRequest = SimpleGraphPointConfigRequest;

export interface UpdateUserProfileRequest {
  accountInformation: {
    username: string;
    menuItemId: number;
  };

  accountEmailAlertConfig: EmailPointConfig;

  favoritePoints: SimpleGraphPointConfigRequest[];
}
