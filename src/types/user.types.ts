import type { EmailPointConfig } from "./account.types";
import type { ApiListData } from "./api.types";
import type { MenuItem } from "./common.types";
import type { UserRole } from "@/lib/constants/role";

export interface User {
  userId: string;
  userName: string;
  userMailAddress: string;
  userPopupEffective: boolean;
}
export interface UserRequest {
  userId: string;
  userName: string;
  userType: number;
  userPasswd?: string;
  menuItemIds: number[];
  groupIds: number[];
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
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export type UserResponse = ApiListData<User>;
export interface UserDetail extends Omit<UserRequest, "userPasswd">, EmailPointConfig {}
