import type { ApiListData } from "./api.types";
import type { UserRole } from "@/lib/constants/role";

export interface User {
  userId: string;
  userName: string;
  userMailAddress: string;
  userPopupEffective: boolean;
}
export type UserFilter = {
  keyword: string;
};
export type UserDeleteRequest = {
  userIdList: string[];
};
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export type UserResponse = ApiListData<User>;
