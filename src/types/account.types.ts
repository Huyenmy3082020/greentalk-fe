import type { MenuList } from "./common.types";

export type Profile = {
  userId: string;
  userType: number;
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

export interface SimpleGraphPointConfigRequest {
  pointId: number;
  menuItemId: string;
}

export type FavoritePointConfigRequest = SimpleGraphPointConfigRequest;
