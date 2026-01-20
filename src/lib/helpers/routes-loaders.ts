import { redirect } from "react-router";

import { isPathAllowed } from "./routes-helper";

import type { Profile } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { DEFAULT_ROUTE, ROUTES } from "@/lib/configs/routes";
import { queryClient } from "@/providers/query-client";
import { accountService, authService } from "@/services/api";
import { useAuthStore } from "@/stores";

/**
 * Protected route loader for dashboard routes
 * - Checks authentication
 * - Fetches menu list from API (using react-query cache)
 * - Updates routes in store
 * - Validates current path against menu permissions
 * - Logs out and redirects to login if path is not allowed
 */
export async function protectedRouteLoader({ request }: { request: Request }) {
  const { user, isAuthenticated, clearAuthStorage, setRoutes, setUser } = useAuthStore.getState();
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
      username: profile.userId,
      userType: profile.userType,
    } as Profile);
    // 3. Update routes in store
    setRoutes(profile.menuList);

    // 4. Check if current path is allowed based on menu list
    // Skip validation for dashboard root path (will be redirected by index route)
    if (currentPath !== ROUTES.DASHBOARD.ROOT && !isPathAllowed(currentPath, profile.menuList)) {
      // Path is not allowed, logout and redirect to login
      // Invalidate menu cache on logout
      queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.MENU });

      // Call logout API to clear backend session (fire-and-forget pattern)
      // Don't wait for response to avoid blocking redirect
      authService.logout().catch((error) => {
        // Log error but don't block redirect
        console.error("Logout API call failed:", error);
      });

      // Clear auth storage immediately
      clearAuthStorage();
      return redirect(ROUTES.AUTH.LOGIN);
    }

    return null;
  } catch (error) {
    // If API call fails, logout and redirect to login
    console.error("Failed to fetch menu list:", error);
    // Invalidate menu cache on error
    queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.MENU });

    // Call logout API to clear backend session (fire-and-forget pattern)
    authService.logout().catch((logoutError) => {
      console.error("Logout API call failed:", logoutError);
    });

    // Clear auth storage immediately
    clearAuthStorage();
    return redirect(ROUTES.AUTH.LOGIN);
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
