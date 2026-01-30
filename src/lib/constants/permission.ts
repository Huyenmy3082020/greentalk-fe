import type { ValueOf } from "@/types";

export const PERMISSIONS = {
  DASHBOARD: {
    SIDEBAR_VIEW: "SIDEBAR_VIEW",
  },
} as const;

export type Permission = ValueOf<{
  [K in keyof typeof PERMISSIONS]: ValueOf<(typeof PERMISSIONS)[K]>;
}>;

export type PermissionCheck =
  | Permission
  | Permission[]
  | { anyOf: Permission[] }
  | { allOf: Permission[] };
