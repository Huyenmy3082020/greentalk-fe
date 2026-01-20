import type { UserRole } from "@/lib/constants/role";

export interface User {
  userId: string;
  userName: string;
  mailAddress: string;
  alertPopup: boolean;
}

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
