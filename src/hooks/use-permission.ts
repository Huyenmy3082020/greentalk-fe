import type { PermissionCheck } from "@/lib/constants";

import { getCurrentUserRole, getPermissionsByRole, hasPermission } from "@/lib/helpers";

export const usePermission = (check?: PermissionCheck) => {
  const role = getCurrentUserRole();
  const permissions = getPermissionsByRole(role);

  return hasPermission(permissions, check);
};
