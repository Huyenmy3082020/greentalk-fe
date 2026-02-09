import { useMutation, useQueryClient, type MutateOptions } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import type { ApiResponse, LoginRequest, Profile } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { DEFAULT_ROUTE } from "@/lib/configs/routes";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { notification } from "@/lib/notification";
import { authService } from "@/services/api";
import { useAuthStore } from "@/stores";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const rememberMe = useAuthStore((s) => s.rememberMe);
  const loginStore = useAuthStore((s) => s.loginStore);
  const logoutStore = useAuthStore((s) => s.logoutStore);
  const setRoutes = useAuthStore((s) => s.setRoutes);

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

  const cleanUpAfterLogout = () => {
    logoutStore();
    queryClient.clear();
    queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.MENU });
  };

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      cleanUpAfterLogout();
    },
    onError: () => {
      cleanUpAfterLogout();
    },
  });

  const handleLogout = async (
    options?: Omit<MutateOptions<ApiResponse, Error, void>, "mutationFn">,
  ) => {
    return await logoutMutation.mutateAsync(undefined, options);
  };

  return {
    rememberMe,
    user: user,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutateAsync,
    logout: handleLogout,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
