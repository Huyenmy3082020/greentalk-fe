import axios from "axios";
import { redirect } from "react-router";

import { isPathAllowed } from "../helpers";

import type { Profile } from "@/types";

import { QUERY_KEYS, DEFAULT_ROUTE, ROUTES, STORAGE_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";
import { accountService, authService } from "@/services/api";
import { abortAllRequests } from "@/services/axios";
import { useAuthStore, storeRegistry } from "@/stores";

/**
 * Force logout and redirect to login page.
 * Used when the user is not authorized or session is invalid.
 */
async function forceLogoutAndRedirect() {
  abortAllRequests();
  storeRegistry.reset(STORAGE_KEYS.AUTH_STORAGE);
  try {
    await authService.logout();
  } catch {
    // Ignore backend logout failure: local logout is already done.
  } finally {
    storeRegistry.resetAllExcept([STORAGE_KEYS.AUTH_STORAGE]);
  }
  return redirect(ROUTES.AUTH.LOGIN);
}

/**
 * Check if the error is a transient/recoverable error (e.g. HMR abort, timeout, network).
 * These errors should NOT trigger a logout.
 */
function isTransientError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;

  const code = error.code;
  // Abort (ERR_CANCELED) — caused by HMR module reload, navigation, etc.
  // Timeout (ECONNABORTED) — already handled by axios interceptor
  if (code === "ERR_CANCELED" || code === "ECONNABORTED") return true;

  // Network error (no response from server) — not an auth issue
  if (!error.response) return true;

  return false;
}

/**
 * Protected route loader for dashboard routes
 * - Checks authentication
 * - Fetches menu list from API (using react-query cache)
 * - Updates routes in store
 * - Validates current path against menu permissions
 * - Logs out and redirects to login if path is not allowed
 */
export async function protectedRouteLoader({ request }: { request: Request }) {
  const { user, isAuthenticated, setRoutes, setUser } = useAuthStore.getState();
  const url = new URL(request.url);
  const currentPath = url.pathname;

  // 1. Check if user is authenticated
  if (!isAuthenticated) {
    return redirect(ROUTES.AUTH.LOGIN);
  }

  try {
    // 2. Fetch menu list from API using react-query
    // This will use react-query's cache (staleTime: 5 minutes)
    const profile = await queryClient.fetchQuery<Profile>({
      queryKey: QUERY_KEYS.AUTH.MENU,
      queryFn: () => accountService.getProfile(),
      staleTime: 24 * 60 * 1000, // 24
    });

    setUser({
      ...user,
      userId: profile.userId,
      username: profile.username,
      userType: profile.userType,
    } as Profile);
    // 3. Update routes in store
    setRoutes(profile.menuList);

    // 4. Check if current path is allowed based on menu list
    // Skip validation for dashboard root path (will be redirected by index route)
    if (currentPath !== ROUTES.DASHBOARD.ROOT && !isPathAllowed(currentPath, profile.menuList)) {
      // Path is not allowed, logout and redirect to login
      return forceLogoutAndRedirect();
    }

    return null;
  } catch (error) {
    // Transient errors (HMR abort, timeout, network) — do NOT logout
    if (isTransientError(error)) {
      return null;
    }

    // Real auth/server errors — force logout
    return forceLogoutAndRedirect();
  }
}

/**
 * Auth route loader (for login page)
 * - Redirects to dashboard if user is already authenticated
 * - Uses saved path from store or default route
 */
export function authRouteLoader() {
  const { isAuthenticated, path: savedPath } = useAuthStore.getState();
  if (isAuthenticated) {
    // User is already logged in, redirect to saved path or default route
    return redirect(savedPath || DEFAULT_ROUTE);
  }

  return null;
}
