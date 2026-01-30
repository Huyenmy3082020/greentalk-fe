import {
  ROLE_PERMISSION_MAP,
  type Role,
  PERMISSIONS,
  type Permission,
  type PermissionCheck,
} from "../constants";

import { useAuthStore } from "@/stores";

export function getAllPermissions(): Permission[] {
  return Object.values(PERMISSIONS).flatMap((group) => Object.values(group));
}

export function getCurrentUserRole(): Role | null {
  const role = useAuthStore?.getState()?.user?.userType;
  return typeof role !== "undefined" ? (Number(role) as Role) : null;
}

export function getPermissionsByRole(role: Role | null): Permission[] {
  const hasRole = role !== undefined && role !== null;
  if (!hasRole) return [];
  return ROLE_PERMISSION_MAP[role] ?? [];
}

export function hasPermission(userPermissions: Permission[], check?: PermissionCheck) {
  if (!check) return true;

  if (typeof check === "string") {
    return userPermissions.includes(check);
  }

  if (Array.isArray(check)) {
    return check.some((p) => userPermissions.includes(p));
  }

  if ("anyOf" in check) {
    return check.anyOf.some((p) => userPermissions.includes(p));
  }

  if ("allOf" in check) {
    return check.allOf.every((p) => userPermissions.includes(p));
  }

  return false;
}
