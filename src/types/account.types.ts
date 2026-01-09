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
