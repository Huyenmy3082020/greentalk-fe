import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/shallow";

import type { LoginRequest, Profile } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { DEFAULT_ROUTE } from "@/lib/configs/routes";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { notification } from "@/lib/notification";
import { authService } from "@/services/api";
import { useAuthStore } from "@/stores";
import { storeRegistry } from "@/stores/store-registry";

export const useAuth = () => {
  const queryClient = useQueryClient();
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
      // Invalidate menu cache to ensure fresh data on next fetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.MENU });
      navigate(path);
    },
  });

  /** Logout mutation */
  const logoutMutation = useMutation({
    mutationFn: authService.logout,
  });

  const handleLogout = async () => {
    clearAuthStorage();
    await logoutMutation.mutateAsync(undefined, {
      onSettled: () => {
        storeRegistry.resetAll();
      },
    });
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
