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
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface AlarmSettings {
  popupEnabled: boolean;
  emailConfigs: EmailAlarmConfig[];
}

export interface AlarmSettingsRequest {
  popupEnabled: boolean;
  emailConfigs: EmailAlarmConfig[];
}
