import { getAllPermissions } from "../helpers";

import { PERMISSIONS, type Permission } from "./permission";

export const ROLE = {
  ADMINISTRATOR: 0,
  SUPER_USER: 100,
  USER: 200,
  SIMPLE_USER: 300,
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export const USER_ROLE_LABELS = {
  [ROLE.ADMINISTRATOR]: "roles.administrator",
  [ROLE.SUPER_USER]: "roles.superUser",
  [ROLE.USER]: "roles.user",
  [ROLE.SIMPLE_USER]: "roles.simpleUser",
} as const;

export const ROLE_PERMISSION_MAP: Record<Role, Permission[]> = {
  [ROLE.ADMINISTRATOR]: getAllPermissions(),
  [ROLE.SUPER_USER]: [
    PERMISSIONS.DASHBOARD.SIDEBAR_VIEW,
    PERMISSIONS.POINT.VIEW_INDIVIDUAL,
    PERMISSIONS.POINT.VIEW_DETAIL,
  ],
  [ROLE.USER]: [PERMISSIONS.DASHBOARD.SIDEBAR_VIEW],
  [ROLE.SIMPLE_USER]: [],
};
