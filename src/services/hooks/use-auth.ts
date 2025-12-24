import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import type { LoginRequest, User } from "@/types";

import { DEFAULT_ROUTE } from "@/lib/configs/routes";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { notification } from "@/lib/notification";
import { authService } from "@/services/api";
import { useAuthStore } from "@/stores";

export const useAuth = () => {
  const { t } = useTranslation("auth");
  const queryClient = useQueryClient();
  const { user, isAuthenticated, rememberMe, path, login, logout } = useAuthStore();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data, variables) => {
      const user: User = {
        userId: data.userId,
        username: data.username,
      };
      // Get default route of user
      const route = getRouteById(data.menuItemId);
      const path = route?.path ?? DEFAULT_ROUTE;
      // Set info to localStorage
      login({
        user,
        path,
        rememberMe: variables.rememberMe,
      });
      notification.success(t("message.loginSuccess"));
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      logout();
      queryClient.clear();
      notification.success(t("message.logoutSuccess"));
    },
    onError: () => {
      logout();
      queryClient.clear();
    },
  });

  // // Get current user
  // const { data: currentUser, isLoading: isLoadingUser } = useQuery({
  //   queryKey: QUERY_KEYS.AUTH.ME,
  //   queryFn: () => authService.getCurrentUser(),
  //   enabled: isAuthenticated && !user,
  //   retry: false,
  // });

  // // Update user in store if fetched
  // if (currentUser && !user) {
  //   useAuthStore.getState().setUser(currentUser);
  // }

  return {
    path,
    rememberMe,
    user: user,
    isAuthenticated,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutateAsync,
    logout: () => logoutMutation.mutateAsync(),
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
