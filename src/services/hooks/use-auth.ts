import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/shallow";

import type { LoginRequest, Profile } from "@/types";

import { DEFAULT_ROUTE, ROUTES, STORAGE_KEYS } from "@/lib/configs";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { resetRedirectState, setIsRedirecting } from "@/lib/http-handler";
import { notification } from "@/lib/notification";
import { queryClient } from "@/providers/query-client";
import { authService } from "@/services/api";
import { abortAllRequests } from "@/services/axios";
import { useAuthStore, storeRegistry } from "@/stores";

interface LogoutOptions {
  redirectToLogin?: boolean;
}

export const useAuth = () => {
  const navigate = useNavigate();

  const { user, rememberMe, loginStore, setRoutes, clearAuthStorage, isAuthenticated } =
    useAuthStore(
      useShallow((s) => ({
        user: s.user,
        rememberMe: s.rememberMe,
        loginStore: s.loginStore,
        setRoutes: s.setRoutes,
        clearAuthStorage: s.clearAuthStorage,
        isAuthenticated: s.isAuthenticated,
      })),
    );

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: ({ data, message }, variables) => {
      notification.success(message);

      const { rememberMe } = variables;
      const currentUser = {
        ...user,
        userId: data.userId,
        username: data.username,
      } as Profile;
      const route = getRouteById(data.menuItemId);
      const path = route?.path ?? DEFAULT_ROUTE;

      loginStore({ user: currentUser, path, rememberMe });
      setRoutes(data.menuList);
      // Allow auth-error-handler to trigger redirects again for the new session.
      resetRedirectState();
      // queryClient.clear() is already called on logout, so there is no stale
      // profile cache here. Avoid invalidateQueries: it would mark the cache
      // stale and force the protectedRouteLoader to refetch /account/me
      // immediately, introducing an unnecessary failure point right after login.
      navigate(path);
    },
  });

  /** Logout mutation */
  const logoutMutation = useMutation({
    mutationFn: authService.logout,
  });

  const handleLogout = async ({ redirectToLogin = false }: LogoutOptions = {}) => {
    setIsRedirecting(true);
    abortAllRequests();
    queryClient.clear();
    storeRegistry.reset(STORAGE_KEYS.AUTH_STORAGE);
    queryClient.clear();
    abortAllRequests();

    if (redirectToLogin) {
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
    }

    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Ignore backend logout failure: local logout is already done.
    } finally {
      storeRegistry.resetAllExcept([STORAGE_KEYS.AUTH_STORAGE]);
      queryClient.clear();
      abortAllRequests();
    }
  };

  return {
    rememberMe,
    user: user,
    isAuthenticated,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutateAsync,
    logout: handleLogout,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    clearAuthStorage,
  };
};
