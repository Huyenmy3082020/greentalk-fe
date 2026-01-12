import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import type { LoginRequest, Profile } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { DEFAULT_ROUTE, ROUTES } from "@/lib/configs/routes";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { notification } from "@/lib/notification";
import { authService } from "@/services/api";
import { useAuthStore } from "@/stores";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const rememberMe = useAuthStore((s) => s.rememberMe);
  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);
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

      login({ user: currentUser, path, rememberMe });
      setRoutes(data.menuList);
      // Invalidate menu cache to ensure fresh data on next fetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.MENU });
      navigate(path);
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: (data) => {
      logout();
      // Clear all queries and remove menu cache
      queryClient.clear();
      queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.MENU });
      notification.success(data?.message);
    },
    onError: () => {
      logout();
      // Clear all queries and remove menu cache
      queryClient.clear();
      queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.MENU });
    },
    onSettled: () => {
      // Success or failure goes to the login screen
      navigate(ROUTES.AUTH.LOGIN);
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
    rememberMe,
    user: user,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutateAsync,
    logout: () => logoutMutation.mutateAsync(),
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
