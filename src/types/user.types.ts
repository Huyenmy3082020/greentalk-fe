import type { EmailPointConfig } from "./account.types";
import type { ApiListData } from "./api.types";
import type { MenuItem } from "./common.types";

export interface User {
  userId: string;
  userName: string;
  userMailAddress: string;
  userPopupEffective: string;
}
export interface UserRequest {
  userId?: string;
  userName: string;
  userType: number;
  userPasswd?: string;
  menuItemIds: number[];
  groupIds: number[];
  emailConfig: EmailPointConfig;
}
export interface Menus extends MenuItem {
  menuId: number;
  menuItemType: number;
}
export interface UserGroup {
  groupId: string;
  groupName: string;
  checked: boolean;
  subGroups: UserGroup[];
}
export type UserFilter = {
  keyword: string;
};
export type UserDeleteRequest = {
  userIdList: string[];
};

export type UserResponse = ApiListData<User>;
export interface UserDetail extends Omit<UserRequest, "userPasswd">, EmailPointConfig {}
