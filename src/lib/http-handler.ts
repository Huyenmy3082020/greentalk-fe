import { authService } from "../services/api";

import { ROUTES, STORAGE_KEYS } from "@/lib/configs";
import { queryClient } from "@/providers/query-client";
import { router } from "@/providers/router";
import { abortAllRequests } from "@/services/axios";
import { useAuthStore } from "@/stores/auth.store";
import { storeRegistry } from "@/stores/store-registry";

export interface SystemErrorState {
  status?: number;
  message?: string;
}

export let isRedirecting = false;

export const setIsRedirecting = (value: boolean): void => {
  isRedirecting = value;
};

const performLogoutAndNavigate = (path: string, state?: unknown): void => {
  if (isRedirecting) return;
  setIsRedirecting(true);

  abortAllRequests();
  queryClient.clear();

  useAuthStore.getState().setUser(null);

  void router.navigate(path, { replace: true, state }).then(() => {
    storeRegistry.reset(STORAGE_KEYS.AUTH_STORAGE);
    queryClient.clear();
    abortAllRequests();
  });

  authService.logout().finally(() => {
    storeRegistry.resetAllExcept([STORAGE_KEYS.AUTH_STORAGE]);
    queryClient.clear();
    abortAllRequests();
  });
};

/**
 * Reset the redirect guard so a new auth-error redirect can be triggered.
 * Must be called after the user successfully logs in, before navigating to
 * the dashboard. Without this, all 401/403/5xx responses after the previous
 * redirect would be permanently silenced for the lifetime of the page.
 */
export const resetRedirectState = (): void => {
  isRedirecting = false;
};

// ============================================
// Handlers
// ============================================

/**
 * 403 Forbidden — the user's session is valid but they have no access.
 * Logout and redirect to the login page.
 */
export const handleForbidden = (): void => {
  performLogoutAndNavigate(ROUTES.AUTH.LOGIN);
};

/**
 * >= 500 Server Error — the backend encountered an unrecoverable error.
 * Logout and redirect to the system-error page, forwarding the error details
 * as React Router state so the page can display them.
 *
 * SystemError page reads: useLocation().state?.message?.status / .message
 */
export const handleServerError = (errorState: SystemErrorState): void => {
  performLogoutAndNavigate(ROUTES.SYSTEM_ERROR, { message: errorState });
};

/**
 * Session expired — the refresh token is invalid or the refresh request failed.
 * Logout and redirect to the session-timeout page.
 */
export const handleSessionExpired = (): void => {
  performLogoutAndNavigate(ROUTES.SESSION_TIMEOUT);
};
